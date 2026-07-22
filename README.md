Tienes toda la razón, cometí un error con el formato de los bloques de código al generarlo y eso causó que el texto se cortara y se saliera de su lugar.

Aquí tienes el bloque corregido para que lo puedas copiar todo con un solo clic, sin que se rompa el formato:

```markdown
# MedicSchedule - Sistema de Gestión Médica Integral

Una plataforma corporativa y robusta diseñada para centralizar, automatizar y optimizar la administración de instituciones clínicas en México. Desarrollado con una arquitectura desacoplada basada en micro-módulos, con soporte multi-rol y persistencia en la nube.

## Tecnologías Utilizadas

**Frontend:**
* React 19 + Vite (Entorno de desarrollo de alto rendimiento)
* Tailwind CSS v4 + shadcn/ui (Sistema de diseño moderno y accesible)
* React Router v7 (Enrutamiento dinámico)
* React Leaflet & Recharts (Mapas interactivos y visualización de datos)

**Backend:**
* Node.js + Express (Servidor y creación de API RESTful)
* Supabase JS SDK (Comunicación con base de datos PostgreSQL)
* JWT & bcryptjs (Autenticación robusta y cifrado)
* whatsapp-web.js & Nodemailer (Automatización de mensajes y correos transaccionales)

## Características Principales

* **Administración Institucional:** Gestión de sucursales con geolocalización, control de personal médico y módulo de auditoría de seguridad en tiempo real.
* **Sala de Consulta Dinámica:** Interfaz interactiva para la captura de signos vitales, registro de diagnósticos y expedición de recetas electrónicas.
* **Recepción y Monitoreo Clínico:** Panel visual en tiempo real para el flujo de lista de espera y motor inteligente para evitar empalmes en las agendas.
* **Notificaciones Automatizadas:** Emisión de recordatorios, códigos QR y avisos mediante WhatsApp Web y correo electrónico de forma totalmente autónoma.

## Instalación y Configuración Local

Sigue estos pasos para levantar el proyecto en tu máquina local.

### 1. Clonar el repositorio
```bash
git clone [https://github.com/TU_USUARIO/MedicSchedule.git](https://github.com/TU_USUARIO/MedicSchedule.git)
cd MedicSchedule
```

### 2. Configurar la Base de Datos
* Crea un proyecto nuevo en tu panel de control de Supabase.
* Ejecuta el script SQL incluido en `database/MedicSchedule.sql` desde el SQL Editor para generar las tablas, vistas y funciones necesarias.

### 3. Configurar el Backend
```bash
cd backend
npm install
```
* Crea un archivo `.env` en la carpeta `backend` basado en tus credenciales de Supabase y servicios externos:
```env
PORT=3000
SUPABASE_URL=[https://tu-proyecto.supabase.co](https://tu-proyecto.supabase.co)
SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_KEY=tu-service-key
SMTP_USER=tu-correo@gmail.com
SMTP_PASS=tu-password
JWT_SECRET=tu-clave-secreta
ENABLE_AUDIT_LOGS=true
```
* Levanta el servidor:
```bash
npm run dev
```

### 4. Configurar el Frontend
Abre una nueva terminal en la raíz del proyecto.
```bash
cd frontend
npm install
```
* Crea un archivo `.env` en la carpeta `frontend` para tus variables de cliente:
```env
VITE_GOOGLE_MAPS_API_KEY=tu-api-key-de-google-maps
```
* Levanta el entorno de desarrollo:
```bash
npm run dev
```
* Visita `http://localhost:5173` en tu navegador.

---

## Autor

**Kevin Cruz** - Desarrollador de Software enfocado en el ecosistema React, Node.js.

```