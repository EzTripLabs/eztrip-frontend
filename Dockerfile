# ---------- STAGE 1: build ----------
FROM node:24.15.0-alpine AS builder

# Habilita pnpm
RUN corepack enable

WORKDIR /app

# Evita erro do husky no container
ENV HUSKY=0

# Copia apenas arquivos necessários para instalar deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Instala dependências
RUN pnpm install --frozen-lockfile

# Variáveis do Vite
ENV VITE_API_URL=/api/

# Copia restante do projeto
COPY . .

# Build
RUN pnpm build

# ---------- STAGE 2: runtime ----------
FROM nginx:1.27-alpine

# Remove config default
RUN rm /etc/nginx/conf.d/default.conf

# Copia config nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia build final
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
