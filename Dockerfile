# ---------- Estágio 1: build ----------
FROM node:24-alpine AS build
WORKDIR /app

# Instala dependências com cache por camada
COPY package.json package-lock.json ./
RUN npm ci

# Copia o código e compila (tsc + vite build -> dist/)
COPY . .
RUN npm run build

# ---------- Estágio 2: runtime (nginx) ----------
FROM nginx:1.27-alpine AS runtime

# Configuração customizada (SPA + cache + headers de segurança)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Apenas o bundle estático gerado pelo build
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
