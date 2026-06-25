# Sistema de Remisión Psicológica — Jorge Lardé

Sistema completo para registro y gestión de remisiones psicológicas estudiantiles.

---

## Estructura del proyecto

```
psicologia/
├── backend/          → Node.js + Express + MongoDB
└── frontend/         → React + Vite
```

---

## Deploy

### Backend → Render

1. Sube la carpeta `backend/` a un repositorio GitHub
2. En [render.com](https://render.com), crea un **Web Service** conectado al repo
3. Configuración:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. En **Environment Variables**, agrega todas las variables del `.env.example`:

```
MONGODB_URI=mongodb+srv://...
JWT_SECRET=JorgeLarde_Reportes_2026$_xK9mP2qR
ADMIN_EMAIL=victoria.guadalupe.mena@clases.edu.sv
ADMIN_USERNAME=admin
ADMIN_PASSWORD=JorgeLarde2026$
RESEND_API_KEY=re_...
FRONTEND_URL=https://TU-APP.vercel.app
PORT=3000
```

5. Copia la URL del servicio (ej: `https://psicologia-backend.onrender.com`)

---

### Frontend → Vercel

1. Sube la carpeta `frontend/` a un repositorio GitHub
2. En [vercel.com](https://vercel.com), importa el repositorio
3. En **Environment Variables**, agrega:

```
VITE_API_URL=https://psicologia-backend.onrender.com/api
```

4. Deploy automático ✅

---

## Rutas

| Ruta | Descripción |
|------|-------------|
| `/` | Formulario de remisión (maestras) |
| `/admin/login` | Login del administrador |
| `/admin` | Panel con listado de remisiones |
| `/admin/caso/:id` | Detalle de un caso |

---

## Credenciales admin (desde .env)

- **Usuario:** `admin`
- **Contraseña:** `JorgeLarde2026$`

---

## API Endpoints

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/api/auth/login` | ❌ | Login admin |
| POST | `/api/referrals` | ❌ | Crear remisión |
| GET | `/api/referrals` | ✅ | Listar todas |
| GET | `/api/referrals/:id` | ✅ | Ver una |
| PATCH | `/api/referrals/:id/estado` | ✅ | Cambiar estado |
| DELETE | `/api/referrals/:id` | ✅ | Eliminar |
| GET | `/api/referrals/pdf/listado` | ✅ | PDF listado general |
| GET | `/api/referrals/pdf/caso/:id` | ✅ | PDF caso individual |
