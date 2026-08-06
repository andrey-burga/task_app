#!/bin/sh

echo "Esperando a que la base de datos responda..."

# Si tienes instalado netcat (nc) o usas un script simple de Python para verificar la conexión:
# Aquí un truco rápido usando Python (ya que la imagen lo tiene) para verificar el puerto de PostgreSQL (ej: 5432)
python -c "
import socket
import time
import os

port = int(os.getenv('DB_PORT', 5432))
host = os.getenv('DB_HOST', 'localhost')

s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
while True:
    try:
        s.connect((host, port))
        s.close()
        break
    except socket.error:
        time.sleep(1)
"

echo "¡Base de datos lista! Ejecutando migraciones..."
alembic upgrade head

echo "Iniciando FastAPI con Uvicorn..."
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000