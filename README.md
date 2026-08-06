# Task App

Proyecto con backend en Python (FastAPI/Flask) y frontend integrado, orquestado con Docker.

---

## 🚀 Guía de Inicio Rápido

### 1. Entorno Virtual de Python (Desarrollo Local)
Para activar el entorno virtual localmente en Windows (PowerShell):
```powershell
.\venv\Scripts\Activate.ps1
```

---

## 🐳 Despliegue con Docker

Para construir y levantar todos los servicios (Base de Datos, Backend y Frontend):
```bash
docker-compose up --build
```

---

## 🗄️ Acceso a la Base de Datos (PostgreSQL)

### Opción A: PostgreSQL Instalado Localmente
Si la base de datos corre directamente en tu sistema local:
```bash
psql -U postgres -d task_app
```

### Opción B: PostgreSQL dentro de Docker
Si el contenedor `task_db` está en ejecución:
```bash
docker exec -it task_db psql -U postgres -d task_app
```

SECRET_KEY=mi_super_secret_key
DATABASE_URL=postgresql://postgres:52773987@localhost:5432/task_app

POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=task_app



ALGORITHM=HS256

ACCESS_TOKEN_EXPIRE_MINUTES=30

REFRESH_TOKEN_EXPIRE_DAYS=7