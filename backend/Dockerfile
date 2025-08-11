# ---------- Stage 1: Build the frontend ----------
FROM node:20-alpine AS fe-build
WORKDIR /fe
COPY ../frontend/package*.json ./
RUN npm ci || npm i
COPY ../frontend ./
RUN npm run build

# ---------- Stage 2: Python backend ----------
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# OS deps (build tools just in case)
RUN apt-get update && apt-get install -y --no-install-recommends build-essential && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install python deps
COPY backend/requirements.txt ./requirements.txt

RUN pip install --no-cache-dir -r requirements.txt

# Copy backend source
COPY backend/ /app


# Put the built frontend where Django serves static files
RUN mkdir -p /app/static/fe
COPY --from=fe-build /fe/dist/ /app/static/fe/

# Collect static (harmless if none)
RUN python manage.py collectstatic --noinput

EXPOSE 8000

# Run with gunicorn in the container
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000"]
