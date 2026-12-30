# Imagen opcional para autoalojar el estático de Rehab (Amplify sigue siendo el hosting principal).
# El contexto necesita site/dist-amplify ya construido (scripts/build-amplify.ps1).
# Imagen unprivileged (escucha en 8080, usuario nginx no root), fijada por digest.
# Repo oficial actual: nginx/nginx-unprivileged (el antiguo nginxinc quedó archivado).
FROM nginx/nginx-unprivileged:1.30.9-alpine@sha256:b9d79d7aac95e04034fa9db151ec63d82bf3f9dd5fdeca24407901e1e9ff8509

USER root
# Parchea los paquetes base de Alpine (busybox/openssl/zlib) al construir.
RUN apk upgrade --no-cache

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY site/dist-amplify/ /usr/share/nginx/html/

USER nginx

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
