# Probar Mindway Capital en tu computadora

## Windows: la forma fácil

1. Instala **Node.js 20 LTS** (nodejs.org) y **Docker Desktop** (docker.com). Abre Docker Desktop.
2. Descarga el proyecto: botón verde **Code → Download ZIP** en GitHub y descomprímelo
   (o `git clone https://github.com/kuchenluys/mindway-capital-app.git`).
3. Dentro de la carpeta, haz **doble clic en `INICIAR-WINDOWS.bat`**.
4. Se abre el navegador en http://localhost:3000. Entra con **demo@mindway.com / demo123**.

Para apagar, cierra las dos ventanas negras. Si algo falla, sigue los pasos manuales de abajo.

---

Necesitas **Node.js 20** (o superior) y **Docker Desktop** abierto.

## 1. Descargar el proyecto

```bash
git clone https://github.com/kuchenluys/mindway-capital-app.git
cd mindway-capital-app
```

## 2. Base de datos y Redis

```bash
DB_PASSWORD=password docker compose up -d postgres redis
```

> Usa solo `postgres redis`. El servicio `app` de `docker-compose.yml` todavía no compila.
>
> `DB_PASSWORD=password` hace que la contraseña de la base de datos coincida con la de
> `backend/.env.example`. En Windows (PowerShell): `$env:DB_PASSWORD="password"; docker compose up -d postgres redis`

## 3. Backend (terminal 1)

```bash
cd backend
cp .env.example .env
npm install
npm run seed     # crea tablas y usuarios de ejemplo (solo la primera vez)
npm run dev      # API en http://localhost:5000
```

Comprueba que responde: http://localhost:5000/api/health

## 4. Frontend (terminal 2)

```bash
cd frontend
npm install
npm run dev      # abre http://localhost:3000
```

## 5. Entrar

| Usuario | Email | Contraseña |
|---|---|---|
| Demo | demo@mindway.com | demo123 |
| Admin | admin@mindway.com | admin123 |
| Premium | maria@example.com | password123 |
| Free | carlos@example.com | password123 |

También puedes crear una cuenta nueva con **Registrarse**.

## Apagar

`Ctrl+C` en las dos terminales y luego `docker compose down`
(añade `-v` para borrar también los datos de la base de datos).

## Problemas frecuentes

- **`npm run seed` falla con "duplicate key"**: los usuarios ya existen; sáltate ese paso.
- **El backend no conecta a la base de datos**: revisa que Docker esté abierto y que en
  `backend/.env` diga `DB_PASSWORD=password`.
- **Puerto ocupado (3000, 5000 o 5432)**: cierra lo que lo use o cambia `PORT` en `backend/.env`.
