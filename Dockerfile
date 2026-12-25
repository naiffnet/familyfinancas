# Dockerfile para implantação no Fly.io / VPS
FROM node:22-slim AS builder

# Instala ferramentas necessárias para compilar dependências nativas (better-sqlite3)
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copia os arquivos de pacotes
COPY package*.json ./

# Instala APENAS dependências de produção (ignora o Electron do devDependencies)
RUN npm ci --omit=dev

# --- Estágio Final ---
FROM node:22-slim

WORKDIR /app

# Copia os arquivos da aplicação com permissões para usuário não-root
COPY --chown=node:node --from=builder /app/node_modules ./node_modules
COPY --chown=node:node package*.json ./
COPY --chown=node:node server.js ./
COPY --chown=node:node src/ ./src/
COPY --chown=node:node scripts/ ./scripts/

# Pasta de dados (volume)
RUN mkdir -p /data && chown -R node:node /data

# Configura porta padrão
EXPOSE 3000

# Variáveis de ambiente de produção padrão
ENV NODE_ENV=production
ENV PORT=3000
# Horário de Brasília: sem isto, depois das 21h o servidor já considera o dia seguinte
ENV TZ=America/Sao_Paulo

# O volume do Fly é montado em /data DEPOIS da imagem: os arquivos já existentes nele
# pertencem ao root (criados quando o app rodava como root) e o chown da imagem não vale
# para o volume. Por isso o contêiner começa como root só para ajustar o dono de /data e,
# em seguida, roda o servidor como o usuário sem privilégios "node" (setpriv, do util-linux).
# Rodar direto com "USER node" já quebrou a gravação no Fly (ver commit 3981de3).
CMD ["sh", "-c", "chown -R node:node /data && exec setpriv --reuid=node --regid=node --init-groups node server.js"]
