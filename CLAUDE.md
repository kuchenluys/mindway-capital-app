# Mindway Capital — notas para Claude

## Cómo trabajar con el dueño (Luis)
- Repórtale **siempre en español**, corto y paso a paso (se satura con mucha información).
- Tiene permiso dado para que Claude **una (merge) los PR a `main`** cuando las pruebas de GitHub pasen; después avisarle.
- Si dice "continuemos con Mindway", lee la lista de pendientes de abajo y propón el siguiente paso.

## Cómo corre la app (en su PC con Windows)
- Doble clic en `INICIAR-WINDOWS.bat` (levanta Postgres y Redis en Docker, instala y arranca). Abre http://localhost:3000
- Usuarios de prueba: admin@mindway.com / admin123 (admin) y demo@mindway.com / demo123.
- Frontend: `frontend/` (Vite + React + TS). Backend: `backend/` (Express + Sequelize + Postgres). Pruebas: `npm test` en cada carpeta.

## Ya hecho
- Admin con usuarios reales (Usuarios), Inversiones con datos reales, TradingView (pantalla completa y abrir en su cuenta).
- Desarrollo (objetivos y hábitos) y Biohacking (métricas) guardan datos reales.
- Selector de idioma y moneda con texto.
- Interactive Brokers (menú 🏦): importa posiciones, operaciones, efectivo y patrimonio por Flex Web Service, solo lectura; token cifrado.
- CamGen · IA (menú "Unidades"): unidad de IA de Mindway, con logo (`frontend/public/camgen-*.jpg`). Cam = camaleón (adaptación), Gen = génesis (generación). Lema: "Adapt. Generate. Transform." — Adaptive Generation Group.

- Logo de Mindway (`frontend/public/mindway-logo.png`, componente `Logo`): gráfico rojo; las ondas son sus iniciales **LM** simulando un fractal del mercado. Reemplazó al 💎. Idea futura: darle efecto más 3D/llamativo.

## Pendientes
1. Servicios reales de CamGen: hoy hay 3 de ejemplo ("por definir") en `frontend/src/pages/CamGen.tsx`. Preguntarle cuáles son.
2. Primera prueba real de IBKR en su PC: crear su usuario (Usuarios → Nuevo, rol Admin), poner token y Query ID, "Sincronizar ahora".
3. Botón para abrir la app de escritorio de TradingView: solo si confirma que `tradingview://` abre la app en Chrome.
4. Su curso de inversiones con IA: integrarlo con CamGen / Mindway cuando dé detalles.
5. Páginas que aún usan datos de ejemplo: Dashboard, Cursos, Comunidad, Planes, Analytics, Contenido.
