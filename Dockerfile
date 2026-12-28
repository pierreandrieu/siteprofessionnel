ARG VERSION_PYTHON=3.14-slim

# Builder stage: install dependencies into a relocatable prefix.
FROM python:${VERSION_PYTHON} AS builder
# Builder stage: install dependencies into a relocatable prefix.
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends build-essential \
    && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --upgrade pip && pip install --prefix=/install -r requirements.txt

# Runtime stage: minimal image with non-root user.
FROM python:${VERSION_PYTHON} AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
      libcairo2 libpango-1.0-0 libgdk-pixbuf-2.0-0 fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

# Non-root user
RUN useradd -m -u 10001 appuser

# App files and dependencies
COPY --from=builder /install /usr/local
COPY . .

# Entry script: migrations + collectstatic + start server
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# Writable dirs
RUN mkdir -p /app/staticfiles /app/media && chown -R appuser:appuser /app

USER appuser
EXPOSE 8000

# Default to dev; compose overrides to prod
ENV DJANGO_SETTINGS_MODULE=sitepro.settings.dev

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["/bin/sh","-c","gunicorn sitepro.wsgi:application \
  --bind=0.0.0.0:8000 \
  --workers=${GUNICORN_WORKERS:-9} \
  --max-requests=1000 \
  --max-requests-jitter=100 \
  --timeout=60 \
  --graceful-timeout=30 \
    --forwarded-allow-ips=127.0.0.1 \
  --access-logfile - \
  --error-logfile - \
  --log-level info"]
