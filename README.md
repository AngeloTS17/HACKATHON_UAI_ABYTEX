# AbyteX Trace

**AbyteX Trace** es una plataforma web de trazabilidad de requerimientos de software en tiempo real, orientada a centralizar proyectos, requerimientos, avances históricos, evidencias multimedia privadas, riesgos, reportes filtrables con exportación a Excel (`.xlsx`) e integración con Pull Requests de GitHub.

---

## Requisitos previos

Para la instalación local del proyecto se requiere contar con las siguientes herramientas:

- **PHP** `^8.3` (con extensiones `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `zip`)
- **Composer** `^2.x`
- **Node.js** `^20` o superior y **npm**
- **MySQL** `^8.0` (recomendado `8.4+` para soporte completo de restricciones `CHECK`)
- **Git**
- *(Opcional, para pruebas locales de webhooks de GitHub)* **Cloudflare Tunnel (`cloudflared`)** o **ngrok**

---

## Stack tecnológico

- **Backend:** Laravel 13, PHP, MySQL, Laravel Fortify (autenticación, 2FA y Passkeys), Laravel Storage (disco privado `local`), OpenSpout (`openspout/openspout` para exportación `.xlsx`).
- **Frontend:** React 19, TypeScript, Inertia.js v3, Tailwind CSS v4, shadcn/ui, Lucide Icons.
- **Calidad y pruebas:** Pest, PHPStan / Larastan (nivel 7) y Laravel Pint.

---

## Pasos de instalación

### 1. Clonación del repositorio

Se clona el repositorio y se accede al directorio del proyecto:

```bash
git clone <URL_DEL_REPOSITORIO> abytex
cd abytex
```

### 2. Instalación de dependencias

Se instalan las dependencias de PHP (backend) y de JavaScript/TypeScript (frontend):

```bash
composer install
npm install
```

### 3. Configuración del entorno (`.env`)

Se genera el archivo `.env` a partir de la plantilla de ejemplo y se crea la clave de aplicación:

```bash
cp .env.example .env
php artisan key:generate
```

*(En Windows PowerShell puede utilizarse `Copy-Item .env.example .env`.)*

A continuación, se configuran las variables de conexión a **MySQL** en `.env`:

```env
APP_NAME="AbyteX Trace"
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=abytex_trace
DB_USERNAME=root
DB_PASSWORD=

QUEUE_CONNECTION=database
FILESYSTEM_DISK=local
```

Previamente debe existir la base de datos `abytex_trace` en el servidor MySQL local (`CREATE DATABASE abytex_trace CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`).

### 4. Migraciones y datos iniciales (Seeders)

Se ejecutan las migraciones (21 tablas de negocio + tablas de infraestructura de Laravel) y se cargan los catálogos y datos ficticios de demostración del proyecto **BOSS** (Waytech Perú / IBR):

```bash
php artisan migrate --seed
```

Si se parte de una base local con un esquema antiguo de pruebas que deba reiniciarse por completo:

```bash
php artisan migrate:fresh --seed
```

Los seeders cargan de forma idempotente:
- **5 roles globales:** `superadmin`, `manager`, `technical_lead`, `developer`, `client`.
- **7 categorías de requerimientos.**
- **Organizaciones y proyecto de demostración:** Waytech Perú (`provider`), IBR (`client`), proyecto `BOSS`, 5 requerimientos (`BOSS-REQ-001` a `BOSS-REQ-005`), 13 avances históricos y 5 riesgos.

#### Cuentas ficticias de demostración

Todas las cuentas semilla utilizan la contraseña `password`:

| Rol | Correo | Organización |
|---|---|---|
| Superadministrador | `admin@waytech.demo` | Waytech Perú |
| Gerente | `gerencia@waytech.demo` | Waytech Perú |
| Líder técnico | `lider@waytech.demo` | Waytech Perú |
| Desarrollador | `dev@waytech.demo` | Waytech Perú |
| Cliente | `cliente@ibr.demo` | IBR |

### 5. Compilación de assets y ejecución local

Para desarrollo, se inician los servicios en terminales independientes:

```bash
# Terminal 1: servidor Laravel
php artisan serve

# Terminal 2: compilador Vite (React + TypeScript + Tailwind)
npm run dev

# Terminal 3: trabajador de colas (necesario para webhooks de GitHub)
php artisan queue:work
```

Para compilar los assets de producción:

```bash
npm run build
```

La aplicación queda disponible en `http://localhost:8000`.

---

## Configuración opcional: Integración con GitHub (Webhooks)

Para habilitar la recepción en tiempo real de Pull Requests mediante una **GitHub App**:

1. Se crea e instala la GitHub App en la cuenta u organización de GitHub con permisos mínimos de lectura (`Metadata: Read-only` y `Pull requests: Read-only`) y suscripción a los eventos `Pull request` y `Pull request review`.
2. Se agregan las variables en `.env` (nunca se suben secretos ni claves `.pem` al repositorio):

```env
GITHUB_API_URL=https://api.github.com
GITHUB_WEBHOOK_SECRET=secreto_aleatorio_compartido_con_github
GITHUB_APP_ID=123456
GITHUB_APP_PRIVATE_KEY="storage/app/private/github-app.pem"
GITHUB_ACCESS_TOKEN=
```

3. Se expone el servidor local mediante un túnel HTTPS (por ejemplo `cloudflared tunnel --url http://localhost:8000`) y se configura como **Webhook URL** de la GitHub App:

```text
https://<subdominio-tunel>/api/webhooks/github
```

4. Se registra la instalación y el repositorio autorizado desde **Integraciones → GitHub**.

5. Al crear un Pull Request que incluya el código de un requerimiento del proyecto (por ejemplo `[BOSS-REQ-002]`) en el título, descripción o nombre de rama, el backend sincroniza y vincula el PR automáticamente sin alterar el progreso funcional del requerimiento.

---

## Verificación y pruebas automatizadas

El proyecto cuenta con verificación de formato, análisis estático y pruebas automatizadas:

```bash
# Backend: limpieza de caché, Laravel Pint, PHPStan (nivel 7) y suite Pest
composer test

# Frontend: verificación de tipos TypeScript y compilación de producción
npm run types:check
npm run build
```
