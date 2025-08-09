FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# OS deps
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential curl && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Requirements (create requirements.txt if you don’t have it)
# Example minimal:
# Django==5.2.5
# djangorestframework==3.15.2
# django-cors-headers==4.4.0
COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy source (mounted in compose too, but copy avoids empty container when volume not mounted)
COPY . /app
