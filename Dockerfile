# Imagen opcional para autoalojar el estático de Rehab (Amplify sigue siendo el hosting principal).
# El contexto necesita site/dist-amplify ya construido (scripts/build-amplify.ps1).
FROM nginx:alpine

# Parchea los paquetes base de Alpine (busybox/openssl/zlib) al construir.
RUN apk upgrade --no-cache

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY site/dist-amplify/ /usr/share/nginx/html/

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
