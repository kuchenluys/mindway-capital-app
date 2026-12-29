# Mindway Capital — notas para Claude

## Cómo trabajar con el dueño (Luis)
- Repórtale **siempre en español**, corto y paso a paso (se satura con mucha información).
- Tiene permiso dado para que Claude **una (merge) los PR a `main`** cuando las pruebas de GitHub pasen; después avisarle.
- Si dice "continuemos con Mindway", lee la lista de pendientes de abajo y propón el siguiente paso.
- **Subir reels de Curioso Animado:** YouTube, Facebook y TikTok se suben con el Chrome de su PC (chat "Curioso Animado y Lovemyself content"). Los chats en la nube no tienen Chrome: dilo en el **primer** mensaje, una sola vez, y no le des vueltas. Desde la nube solo sale Instagram @curiosoanimado10 por vidIQ. Revisa antes si vidIQ ya tiene conectado YouTube o Facebook de Curioso Animado (al 28 dic 2026, no; el YouTube conectado es Kuchenluis y el TikTok "Luis Kaolan" no es el del canal).
- Quiere automatizar: que él solo diga "sí". No le pidas repetir datos ni permisos que ya dio.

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
- Herramientas de IA (del reel de ivanvazquez_dev): Ponytail está en `.claude/skills/ponytail`. SkillSpector, Agent Reach, claude-mem y FreeLLMAPI se instalan en su PC con `INSTALAR-HERRAMIENTAS-IA.bat` (versiones fijas; falta que lo pruebe en Windows). FreeLLMAPI es solo uso personal: no conectarlo a Mindway. Agent Reach: no iniciar sesión con sus cuentas principales.
- Skill `cinematografia`: motor de escenas 3D con código y sonido real para cualquier video. Le encantó la imagen; el sonido sintético no. La usa también `noticias-enig-mass`.

## Pendientes
1. Servicios reales de CamGen: hoy hay 3 de ejemplo ("por definir") en `frontend/src/pages/CamGen.tsx`. Preguntarle cuáles son.
2. Primera prueba real de IBKR en su PC: crear su usuario (Usuarios → Nuevo, rol Admin), poner token y Query ID, "Sincronizar ahora".
3. Botón para abrir la app de escritorio de TradingView: solo si confirma que `tradingview://` abre la app en Chrome.
4. Su curso de inversiones con IA: integrarlo con CamGen / Mindway cuando dé detalles.
5. Páginas que aún usan datos de ejemplo: Dashboard, Cursos, Comunidad, Planes, Analytics, Contenido.
6. CamGen: agregar una sección nueva de **creación con IA** (monetizar y automatizar canales de YouTube, publicidad, planos, etc.), separada de "Inversiones con IA" (que queda para trading). Le gustó cómo se ve la página de CamGen.
7. Proyecto aparte (no es parte de esta app): automatizar su canal de YouTube de figuras/personajes hechos con IA (guion → imágenes → edición → subida programada, con su revisión antes de publicar). Lo retoma diciendo "empecemos con lo de YouTube".
8. Canal de noticias **ENIG-MASS** (YouTube, programa "Lo Confirmado"): videos largos de noticias mundiales impactantes, con seguimiento de Cuba por ahora. Todo está en la skill `noticias-enig-mass`; úsala siempre que escriba algo de ENIG-MASS, Cuba, noticias, videos o sonidos, junto con `enig-mass-sin-trabas` y `cinematografia`. Se empieza con "crea el siguiente video de enigmas" o "CamGen, genera el video de enigmas", en cualquier chat; la tarea de cada 3 horas está en pausa. Nunca entregar un video sin sonido ni subir ninguno sin su sí a ese video.
