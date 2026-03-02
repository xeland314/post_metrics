# PostMetrics Pro 🚀

**PostMetrics Pro** es una plataforma integral de análisis para marcas personales, diseñada para rastrear, visualizar y optimizar el rendimiento en múltiples redes sociales. Combina una arquitectura robusta en **Go**, un frontend moderno en **React** con estética Cyberpunk, e inteligencia estratégica potenciada por **Google Gemini**.

---

## 🏗️ Arquitectura del Sistema

El proyecto sigue una separación clara de responsabilidades dividida en capas:

### Backend (Golang)
- **Handlers**: Rutas y gestión de peticiones HTTP usando `chi v5`.
- **Services**: Lógica de negocio y orquestación de datos.
- **Repositories**: Capa de persistencia con **SQLite**.
- **Models**: Definiciones de estructuras de datos (una por archivo).
- **MCP Server**: Servidor dedicado para comunicación directa con agentes de IA.

### Frontend (React + TypeScript)
- **Atomic Design**: Componentes especializados en `src/components/dashboard/`.
- **Custom Hooks**: Lógica de estado y cálculos extraída de la UI (`useDashboardData`).
- **Capa de API**: Centralización de peticiones `fetch` en `src/api/`.
- **Styling**: Tailwind CSS v4 con soporte nativo para **Modo Claro/Oscuro**.

---

## ✨ Características Principales

- **Dashboard Unificado**: Visualiza métricas de TikTok, Instagram, Threads, YouTube, RedNote, X (Twitter), Facebook y LinkedIn.
- **KPIs Globales**: Tarjetas de alto nivel para Alcance, Interacciones y Engagement Rate.
- **IA Estratégica**: Generación de reportes automáticos con Gemini para obtener insights técnicos y hojas de ruta de crecimiento.
- **Modo Dual**: Interfaz Cyberpunk (oscuro) y Minimalista Profesional (claro).
- **Entrada Masiva**: Diálogo de registro de métricas optimizado para subir múltiples registros sin interrupciones.
- **MCP Ready**: Preparado para que IAs como Claude o Gemini lean y escriban datos directamente.

---

## 🚀 Guía de Inicio Rápido

### Requisitos Previos
- Go 1.24 o superior.
- Node.js & npm.
- Una API Key de Google AI Studio (Gemini).

### Instalación y Configuración

1. **Clonar y preparar el entorno**:
   ```bash
   go mod tidy
   cd frontend && npm install
   ```

2. **Variables de Entorno**:
   ```bash
   export GEMINI_API_KEY="tu_clave_de_gemini"
   ```

3. **Construir el Frontend**:
   ```bash
   cd frontend
   npm run build
   ```

4. **Ejecutar el Servidor**:
   ```bash
   cd ..
   go run cmd/api/main.go
   ```
   La aplicación estará disponible en `http://localhost:8080`.

---

## 🔌 API Endpoints

### Publicaciones
- `GET /posts`: Listar todas las publicaciones.
- `POST /posts`: Crear una nueva publicación (Nombre, Formato, Categoría).
- `GET /posts/{id}`: Obtener detalles de un post.

### Métricas
- `GET /metrics`: Obtener historial global de todas las métricas.
- `POST /metrics`: Registrar nueva interacción (Vistas, Likes, Comentarios, Compartidos, Guardados).
- `GET /posts/{id}/metrics`: Obtener evolución histórica de un post específico.

### Inteligencia Artificial
- `GET /insights`: Recuperar los últimos reportes generados por la IA.
- `POST /insights/generate`: Disparar el análisis de Gemini sobre los datos actuales.

---

## 🤖 Configuración MCP (Model Context Protocol)

Este proyecto incluye un servidor MCP que permite a los agentes de IA interactuar con tu base de datos local sin pasar por la interfaz web.

### Herramientas disponibles para la IA:
- `list_posts`: Permite a la IA ver tu catálogo de publicaciones.
- `fetch_social_data`: (Simulado) La IA puede "traer" datos de plataformas externas.
- `register_metric`: La IA puede guardar datos directamente en tu base de datos.

### Configuración en Claude Desktop:
Añade lo siguiente a tu `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "post-metrics": {
      "command": "go",
      "args": ["run", "/ruta/a/tu/proyecto/post_metrics/cmd/mcp/main.go"]
    }
  }
}
```

---

## 🎨 Personalización Estética
El sistema de temas está definido en `frontend/src/index.css` utilizando variables de CSS y el nuevo motor de Tailwind v4. Los bordes industriales (`radius: 0`) y los gradientes radiales se adaptan dinámicamente al toggle de tema en el Header.

---

*Generado automáticamente por Gemini CLI - Marzo 2026*
