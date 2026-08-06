import os
from pathlib import Path

from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.database import Base, engine
from app.routers import assessment, auth, food, meal, profile, stats, tasks, users,finance,assessment





from app.models.user import User

app = FastAPI()

# Configuración de Orígenes CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Inclusión de Routers de la API
# Nota: Si tus routers no tienen "/api" dentro de sus archivos, puedes agregarlo aquí, por ejemplo:
# app.include_router(users.router, prefix="/api/v1")
app.include_router(users.router)
app.include_router(auth.router)
app.include_router(tasks.router)
app.include_router(stats.router)
app.include_router(meal.router)
app.include_router(food.router)
app.include_router(profile.router)
app.include_router(assessment.router)
app.include_router(finance.router)
app.include_router(assessment.router)

# Configuración para servir el Frontend (SPA)
BASE_DIR = Path(__file__).resolve().parent.parent
frontend_dist = BASE_DIR / "frontend" / "dist"

if frontend_dist.exists():
    # Servir la carpeta de recursos estáticos generados por Vite
    app.mount(
        "/assets",
        StaticFiles(directory=frontend_dist / "assets"),
        name="assets",
    )

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        # 1. Si la ruta intenta buscar la API pero no se interceptó arriba, es un 404 real de la API
        if full_path.startswith("api"):
            return JSONResponse(
                status_code=status.HTTP_404_NOT_FOUND,
                content={"detail": "API endpoint not found"}
            )

        # 2. Si el navegador pide un archivo estático de la raíz (ej: favicon.ico, logo.png, manifest.json)
        # comprobamos si físicamente existe en el directorio de producción.
        file_path = frontend_dist / full_path
        if full_path and file_path.is_file():
            return FileResponse(file_path)

        # 3. De lo contrario, cualquier otra ruta web (ej: /tasks, /nutrition) es manejada por React Router
        return FileResponse(frontend_dist / "index.html")
else:
    print(f"⚠️ Alerta: No se detectó la carpeta del frontend en {frontend_dist}. ¿Olvidaste compilar?")