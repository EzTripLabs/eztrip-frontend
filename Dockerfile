# ---------- STAGE 1: build ----------
FROM node:20-alpine AS builder

# Habilita pnpm
RUN corepack enable

WORKDIR /app

# Copia apenas arquivos necessários para instalar deps
COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

# Recebe valor do compose
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Copia o restante do projeto
COPY . .

# Build do Vite
RUN pnpm build

# ---------- STAGE 2: runtime ----------
FROM nginx:1.27-alpine

# Remove config default
RUN rm /etc/nginx/conf.d/default.conf

# Copia config do nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia arquivos buildados
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
