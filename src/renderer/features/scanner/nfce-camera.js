/**
 * src/renderer/features/scanner/nfce-camera.js
 * Captura dos códigos da nota: câmera ao vivo, foto e PDF. A interpretação fica em nfce-parser.js.
 */

// ── Bibliotecas de leitura, carregadas só quando o leitor abre ──
function loadVendorScript(src) {
  return new Promise(res => {
    const s = document.createElement('script');
    s.src = src; s.onload = () => res(true); s.onerror = () => res(false);
    document.head.appendChild(s);
  });
}

async function ensureEnginesLoaded() {
  const tasks = [];
  if (typeof window.jsQR !== 'function') tasks.push(loadVendorScript('js/vendor/jsQR.js'));
  if (typeof window.QRCode === 'undefined') tasks.push(loadVendorScript('js/vendor/qrcode.min.js'));
  if (typeof window.pdfjsLib === 'undefined') tasks.push(loadVendorScript('js/vendor/pdf.min.js'));
  await Promise.all(tasks);
  try {
    if (window.pdfjsLib && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'js/vendor/pdf.worker.min.js';
    }
  } catch (e) {}
}

// ── Leitura de QR em pixels ──
function readQr(rgba, width, height, inversionAttempts = 'attemptBoth') {
  if (typeof window.jsQR !== 'function') return null;
  const qr = window.jsQR(rgba, width, height, { inversionAttempts });
  return (qr && qr.data) || null;
}

const readQrFromCanvas = (ctx, x, y, w, h, inversionAttempts) =>
  readQr(ctx.getImageData(x, y, w, h).data, w, h, inversionAttempts);

/** Máscara de imagem do PDF (1 byte ou 1 bit por pixel) em RGBA, o formato que o jsQR lê. */
function pdfMaskToRgba({ width, height, data }) {
  const rgba = new Uint8ClampedArray(width * height * 4);
  const setPixel = (index, v) => { rgba[index] = v; rgba[index + 1] = v; rgba[index + 2] = v; rgba[index + 3] = 255; };
  const rowBytes = Math.ceil(width / 8);
  if (data.length === width * height) {
    for (let p = 0; p < data.length; p++) setPixel(p * 4, data[p]);
  } else if (data.length === rowBytes * height || data.length === Math.ceil((width * height) / 8)) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const bit = (data[y * rowBytes + Math.floor(x / 8)] >> (7 - (x % 8))) & 1;
        setPixel((y * width + x) * 4, bit ? 0 : 255);
      }
    }
  }
  return rgba;
}

/** QR Codes embutidos como imagem numa página do PDF: mais nítidos que a página renderizada. */
async function scanPdfPageMasks(page) {
  const codes = new Set();
  try {
    const opList = await page.getOperatorList();
    await Promise.all(opList.argsArray.map(args => {
      const objId = args && (typeof args[0] === 'string' ? args[0] : args[0]?.data);
      if (typeof objId !== 'string' || !/^(mask|img)_/.test(objId)) return null;
      return new Promise((resolve) => {
        page.objs.get(objId, (obj) => {
          if (obj && obj.data && obj.width > 50 && obj.height > 50) {
            const code = readQr(pdfMaskToRgba(obj), obj.width, obj.height);
            if (code) codes.add(code);
          }
          resolve();
        });
      });
    }));
  } catch (e) {}
  return [...codes];
}

const NFCeCameraManager = {
  videoElement: null, stream: null, track: null, scanIntervalId: null, isScanning: false, currentFacingMode: 'environment', isTorchOn: false, barcodeDetector: null,

  async initEngines() {
    await ensureEnginesLoaded();
    if ('BarcodeDetector' in window) {
      try {
        const formats = await window.BarcodeDetector.getSupportedFormats();
        if (formats.includes('qr_code')) this.barcodeDetector = new window.BarcodeDetector({ formats: ['qr_code', 'ean_13', 'code_128', 'itf'] });
      } catch (e) {}
    }
  },

  async start(videoEl, onResult, onError) {
    this.videoElement = videoEl; this.isScanning = true;
    await this.initEngines();
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('Câmera não suportada.');
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: this.currentFacingMode }, width: { min: 640, ideal: 1280 }, height: { min: 480, ideal: 720 } }, audio: false });
      this.videoElement.srcObject = this.stream;
      await this.videoElement.play();
      this.track = this.stream.getVideoTracks()[0];
      this.startScanLoop(onResult);
    } catch (err) {
      this.isScanning = false;
      onError(err);
    }
  },

  startScanLoop(onResult) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
    const scanFrame = async () => {
      if (!this.isScanning) return;
      const video = this.videoElement;
      if (!video || video.readyState < 2) {
        this.scanIntervalId = requestAnimationFrame(scanFrame);
        return;
      }

      const nativeCodes = await this.detectNative(video);
      if (nativeCodes.length) { this.handleDetectedCodes(nativeCodes, onResult); return; }

      try {
        const maxDim = 800;
        let w = video.videoWidth || 640, h = video.videoHeight || 480;
        if (w > maxDim) { h = Math.round((h * maxDim) / w); w = maxDim; }
        canvas.width = w; canvas.height = h;
        ctx.drawImage(video, 0, 0, w, h);
        let code = readQrFromCanvas(ctx, 0, 0, w, h, 'dontInvert');
        if (!code) {
          const cropW = Math.round(w * 0.65), cropH = Math.round(h * 0.65);
          code = readQrFromCanvas(ctx, Math.round((w - cropW) / 2), Math.round((h - cropH) / 2), cropW, cropH);
        }
        if (code) { this.handleDetectedCodes([code], onResult); return; }
      } catch (err) {}
      if (this.isScanning) this.scanIntervalId = setTimeout(() => requestAnimationFrame(scanFrame), 80);
    };
    requestAnimationFrame(scanFrame);
  },

  /** Leitor nativo do navegador, quando existe. Devolve [] se não houver ou se falhar. */
  async detectNative(source) {
    if (!this.barcodeDetector) return [];
    try {
      const barcodes = await this.barcodeDetector.detect(source);
      return barcodes.map(b => b.rawValue).filter(Boolean);
    } catch (e) { return []; }
  },

  handleDetectedCodes(rawList, onResult) {
    if (!this.isScanning) return;
    this.isScanning = false;
    playScanBeep(); vibrateDevice(80);
    const parsed = mergeScanResults(rawList);
    this.stop();
    onResult(parsed);
  },

  /** Procura QR na imagem inteira e em recortes da parte de baixo, onde as faturas costumam trazê-lo. */
  async scanCanvasMultiQR(canvas) {
    const detected = new Set(await this.detectNative(canvas));
    const ctx = canvas.getContext('2d', { willReadFrequently: true }), w = canvas.width, h = canvas.height;
    const slices = [[0, 0, 1, 1], [0, 0.6, 0.55, 0.4], [0.45, 0.6, 0.55, 0.4], [0.2, 0.6, 0.6, 0.4], [0, 0.7, 1, 0.3]];
    for (const [x, y, sw, sh] of slices) {
      try {
        const code = readQrFromCanvas(ctx, Math.round(w * x), Math.round(h * y), Math.round(w * sw), Math.round(h * sh));
        if (code) detected.add(code);
      } catch (e) {}
    }
    return [...detected];
  },

  async scanFile(file, onResult) {
    await this.initEngines();
    try {
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) await this.scanPdf(file, onResult);
      else await this.scanImage(file, onResult);
    } catch (err) { console.error(err); toast('Erro ao processar arquivo da nota: ' + err.message, 'error'); }
  },

  async scanPdf(file, onResult) {
    if (!window.pdfjsLib) throw new Error('Leitor de PDF não inicializado.');
    toast('Lendo páginas e dados fiscais do PDF...', 'info');
    const pdfDoc = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise, allCodes = [];
    let fullPdfText = '';
    for (let pageNum = 1; pageNum <= Math.min(pdfDoc.numPages, 4); pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      try { const tc = await page.getTextContent(); fullPdfText += ' ' + tc.items.map(it => it.str).join(' '); } catch (e) {}
      allCodes.push(...await scanPdfPageMasks(page));
      const vp = page.getViewport({ scale: 2.0 }), canvas = document.createElement('canvas');
      canvas.width = vp.width; canvas.height = vp.height;
      await page.render({ canvasContext: canvas.getContext('2d', { willReadFrequently: true }), viewport: vp }).promise;
      allCodes.push(...await this.scanCanvasMultiQR(canvas));
    }
    const merged = mergeScanResults(allCodes, extractInfoFromText(fullPdfText));
    if (merged && (merged.accessKey || merged.pixCode || merged.amount || merged.dueDate || merged.nNF || (merged.description && !merged.description.startsWith('Compra Cupom')))) {
      playScanBeep(); vibrateDevice(80);
      this.stop();
      onResult(merged);
    } else { toast('Nenhum dado fiscal ou QR Code legível foi identificado neste PDF.', 'warning'); }
  },

  async scanImage(file, onResult) {
    const img = new Image(), objectUrl = URL.createObjectURL(file);
    await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = objectUrl; });
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
    let codes = [];
    for (const maxDim of [2000, 1400, 900]) {
      let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      if (w > maxDim || h > maxDim) { if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; } else { w = Math.round((w * maxDim) / h); h = maxDim; } }
      canvas.width = w; canvas.height = h; ctx.drawImage(img, 0, 0, w, h);
      codes = await this.scanCanvasMultiQR(canvas);
      if (codes.length) break;
    }
    URL.revokeObjectURL(objectUrl);
    if (codes.length) this.handleDetectedCodes(codes, onResult);
    else toast('Nenhum QR Code legível encontrado nesta imagem.', 'warning');
  },

  async toggleTorch() {
    if (!this.track) return false;
    try {
      const cap = this.track.getCapabilities ? this.track.getCapabilities() : {};
      if (cap.torch) {
        this.isTorchOn = !this.isTorchOn;
        await this.track.applyConstraints({ advanced: [{ torch: this.isTorchOn }] });
        return this.isTorchOn;
      }
    } catch (e) {}
    return false;
  },

  async switchCamera(onResult, onError) {
    this.stop();
    this.currentFacingMode = this.currentFacingMode === 'environment' ? 'user' : 'environment';
    await this.start(this.videoElement, onResult, onError);
  },

  stop() {
    this.isScanning = false;
    // O mesmo campo guarda ora um timeout, ora um requestAnimationFrame
    if (this.scanIntervalId) { clearTimeout(this.scanIntervalId); cancelAnimationFrame(this.scanIntervalId); this.scanIntervalId = null; }
    if (this.stream) {
      this.stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      this.stream = null; this.track = null;
    }
    if (this.videoElement) this.videoElement.srcObject = null;
  }
};
