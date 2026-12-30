# Imagen opcional para autoalojar el estático de Rehab (Amplify sigue siendo el hosting principal).
# El contexto necesita site/dist-amplify ya construido (scripts/build-amplify.ps1).
# Imagen unprivileged (escucha en 8080, usuario nginx no root), fijada por digest.
FROM nginxinc/nginx-unprivileged:1.30.6-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03

USER root
# Parchea los paquetes base de Alpine (busybox/openssl/zlib) al construir.
RUN apk upgrade --no-cache

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY site/dist-amplify/ /usr/share/nginx/html/

USER nginx

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
