# Loopzyx - Red Social

Loopzyx es una plataforma de redes sociales moderna construida con React en el frontend y Node.js con Express en el backend, utilizando PostgreSQL como base de datos.

## 🚀 Características

- Autenticación de usuarios con JWT
- Sistema de amistad y solicitudes
- Chat en tiempo real con Socket.IO
- Notificaciones
- Perfiles de usuario personalizables
- Interfaz responsiva

## 🛠️ Tecnologías

### Frontend
- React 19
- React Router DOM
- Socket.IO Client
- Vite
- Tailwind CSS

### Backend
- Node.js
- Express
- Socket.IO
- PostgreSQL
- JWT para autenticación
- Bcrypt para hashing de contraseñas
- Nodemailer para envío de correos

### Base de Datos
- PostgreSQL
- Docker (para desarrollo local)

## 📦 Instalación

### Requisitos previos

- Node.js (v18 o superior)
- npm o yarn
- Docker y Docker Compose (para la base de datos)
- PostgreSQL (o usar el contenedor Docker proporcionado)

### Configuración

1. Clona el repositorio:
   ```bash
   git clone [URL_DEL_REPOSITORIO]
   cd Loopzyx-demo
   ```

2. Configura la base de datos:
   ```bash
   cd db
   docker-compose up -d
   ```

3. Configura el backend:
   ```bash
   cd app/backend
   npm install
   cp .env.example .env
   # Edita el archivo .env con tus credenciales
   ```

4. Configura el frontend:
   ```bash
   cd ../frontend
   npm install
   cp .env.example .env
   # Ajusta las variables de entorno según sea necesario
   ```

## 🚀 Ejecución

### Desarrollo

1. Inicia el servidor de desarrollo del backend:
   ```bash
   cd app/backend
   npm run dev
   ```

2. En otra terminal, inicia el servidor de desarrollo del frontend:
   ```bash
   cd app/frontend
   npm run dev
   ```

3. Abre tu navegador en `http://localhost:5173`

### Producción

1. Construye el frontend:
   ```bash
   cd app/frontend
   npm run build
   ```

2. Inicia el servidor de producción:
   ```bash
   cd ../backend
   npm start
   ```

## 📂 Estructura del Proyecto

```
Loopzyx-demo/
├── app/
│   ├── backend/           # Código del servidor
│   │   ├── src/
│   │   │   ├── config/    # Configuraciones
│   │   │   ├── controllers/
│   │   │   ├── models/
│   │   │   ├── routes/
│   │   │   └── app.js
│   │   └── .env
│   │
│   └── frontend/          # Aplicación React
│       ├── public/
│       └── src/
│           ├── components/
│           ├── pages/
│           ├── context/
│           └── ...
│
└── db/                    # Configuración de la base de datos
    ├── docker-compose.yml
    └── loopzyx.sql        # Esquema de la base de datos
```

## 🌐 Variables de Entorno

### Backend (.env)
```
PORT=5000
JWT_SECRET=tu_jwt_secreto
DB_USER=postgres
DB_PASSWORD=tu_contraseña
DB_HOST=localhost
DB_PORT=5432
DB_NAME=loopzyx
EMAIL_USER=tu_correo@gmail.com
EMAIL_PASS=tu_contraseña_de_app
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000
```

## 🤝 Contribución

1. Haz un fork del proyecto
2. Crea una rama para tu característica (`git checkout -b feature/AmazingFeature`)
3. Haz commit de tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Haz push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia ISC.

---

Desarrollado con ❤️ por Nasaro
