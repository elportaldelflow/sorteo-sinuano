# 🎰 Plataforma Web Automatizada de Rifas y Sorteos: Sinuano Noche 2026

Plataforma web moderna, rápida y responsiva para gestionar y automatizar la venta de números de rifas en Colombia con pagos por **Nequi**, generación de **boletos digitales con código QR**, notificación por **WhatsApp** y verificación de ganador con la **Lotería Oficial Sinuano Noche** del 31 de Diciembre de 2026.

---

## ✨ Características Principales

### 🎟️ Para el Comprador
- **Tablero Interactivo de 1,000 Números:** Rango del `0000` al `0999` y `1000`.
- **Filtros por Centenas y Buscador:** Búsqueda en tiempo real de números específicos.
- **Selector de Números de la Suerte:** Generador aleatorio para comprar 1, 3, 5 o 10 números con 1 solo clic.
- **Reserva Temporal Inteligente:** Bloqueo automático durante 15 minutos mientras el cliente transfiere por Nequi para evitar compras simultáneas.
- **Checkout Integrado con Nequi:** Copia rápida del número de celular del organizador y subida de captura de pantalla del comprobante.
- **Boleto Digital con QR:** Generación inmediata de ticket digital con estado (Pendiente / Aprobado), imprimible y con enlace directo a WhatsApp.

### 🛡️ Para el Administrador (`/admin`)
- **Panel Protegido por PIN:** Acceso seguro (PIN por defecto: `1234`).
- **Métricas en Tiempo Real:** Total recaudado en COP, boletos vendidos, porcentaje de la meta y comprobantes pendientes.
- **Validación con 1 Clic:** Revisa la captura de pantalla de Nequi y aprueba o rechaza el pedido en segundos.
- **Módulo Oficial Sinuano Noche:** Ingresa las cifras ganadoras del sorteo oficial y el sistema detecta automáticamente quién es el ganador con sus datos de contacto.
- **Exportar a Excel:** Descarga de la lista completa de compradores en formato CSV.

---

## 🛠️ Stack Tecnológico

- **Frontend & Backend:** [Next.js](https://nextjs.org/) (App Router) + [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Estilos:** [Tailwind CSS](https://tailwindcss.com/) + [Lucide Icons](https://lucide.dev/)
- **Base de Datos:** [SQLite](https://www.sqlite.org/) con [Prisma ORM](https://www.prisma.io/)
- **Efectos y QR:** `qrcode`, `canvas-confetti`

---

## 🚀 Instalación y Puesta en Marcha Local

### 1. Clonar el repositorio
```bash
git clone https://github.com/elportaldelflow/sorteo-sinuano.git
cd sorteo-sinuano
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno y Base de Datos
Copia el archivo `.env.example` a `.env`:
```bash
cp .env.example .env
```

Ejecuta la migración de la base de datos y el script seed para poblar los 1,000 números:
```bash
npx prisma db push
node prisma/seed.js
```

### 4. Iniciar el servidor
```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.
Para acceder al panel administrativo, ingresa a [http://localhost:3000/admin](http://localhost:3000/admin) con el PIN `1234`.

---

## 📄 Licencia
Este proyecto es privado y de uso exclusivo para la dinámica de la Gran Rifa Sinuano Noche.