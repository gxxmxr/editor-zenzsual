# Cómo poner este editor en otro portátil

Este repositorio es privado. Trae el código, tu estilo (`estilo/`, `estilos/`), los mockups de productos (`biblioteca/productos/`), la guía y la cola (`proyectos/_cola/`), las plantillas de proyecto y una copia de tus skills, subagentes, tarea programada y memorias (`instalacion-claude/`).

**No trae** los videos originales ni los editados (unos 19 GB), ni los programas que se instalan aparte (ffmpeg, whisper y sus modelos, Python, Node). Tus llaves tampoco viajan en el repositorio.

## 1. Programas
Instala Git, Node.js 24 y Claude Code (la app de escritorio). La guía [docs/instalar-windows.es.md](docs/instalar-windows.es.md) explica cada uno.

## 2. Bajar el proyecto
En PowerShell, dentro de la carpeta donde lo quieras (por ejemplo `C:\Users\TU_USUARIO\Editor`):

```powershell
gh auth login
```

```powershell
gh repo clone gxxmxr/editor-zenzsual mi-editor
```

```powershell
cd mi-editor; npm ci; npm run instalar
```

Si el plan se ve bien, instala lo que falta:

```powershell
npm run instalar -- --si
```

Después, Python con sus paquetes:

```powershell
uv venv .venv --python 3.12; uv pip install --python .venv\Scripts\python.exe -r herramientas/py/requirements.txt opencv-python opencv-contrib-python
```

Comprueba que todo esté:

```powershell
npx tsx herramientas/doctor.ts
```

## 3. Skills, subagentes, tarea y memorias de Claude
Desde la carpeta `mi-editor`:

```powershell
powershell -ExecutionPolicy Bypass -File instalacion-claude\instalar.ps1
```

Copia `instalacion-claude/skills/editar` a `~/.claude/skills/`, los subagentes a `~/.claude/agents/`, la tarea "Links para editar" a `~/.claude/scheduled-tasks/` y las memorias a la carpeta de memoria del proyecto. No reemplaza nada que ya exista.

La tarea programada llega **pausada en la práctica**: para que corra, créala o actívala desde la app (Tareas programadas), apuntando a esta carpeta.

## 4. Rutas que cambian
Las guías usan rutas de este portátil (`C:/Users/GIOMAR/...`). Si en el otro tu usuario de Windows es distinto, cambia:
- `.claude/settings.json` → `EDITOR_WHISPER_MODELO` (dónde quedó el modelo de whisper).
- La variable `EDITOR_WHISPER_CLI` (ruta de `whisper-cli.exe`, la da `npm run instalar`).
- Las rutas `C:/Users/GIOMAR/...` en `proyectos/_cola/GUIA.md`, `instalacion-claude/` y la tarea.
- La carpeta de entrega `Downloads/Editados Cloud`.

## 5. Video de referencia de las animaciones
La guía usa "¿Qué pasa en la menopausia?". Viene en `proyectos/2026-12-17-nuevo-dos-partes/final-p1-v12.mp4`. Si quieres la ruta de Descargas, cópialo a `Downloads/Editados Cloud/que pasa en (menopausia y deseo).mp4`.

## Mantener los dos portátiles iguales
Antes de trabajar: `git pull`. Al terminar un cambio de guía, estilo o código: `git add -A; git commit -m "..."; git push`. Los videos siguen sin subirse (están en `.gitignore`).
