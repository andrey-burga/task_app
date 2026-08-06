# =====================================
# ETAPA 1 - Construir React
# =====================================
FROM node:22 AS frontend-builder

WORKDIR /frontend

COPY frontend/package*.json ./
RUN npm install

COPY frontend/ .
RUN npm run build

# =====================================
# ETAPA 2 - Backend
# =====================================
FROM python:3.12-slim 

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Dependencias del sistema para WeasyPrint
RUN apt-get update && apt-get install -y \
    libglib2.0-0 \
    libcairo2 \
    libpango-1.0-0 \
    libpangocairo-1.0-0 \
    libffi-dev \
    shared-mime-info \
    fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY app/ ./app
COPY alembic/ ./alembic
COPY alembic.ini .
COPY start.sh .

COPY --from=frontend-builder /frontend/dist ./frontend/dist

RUN chmod +x start.sh

EXPOSE 8000

CMD ["./start.sh"]
