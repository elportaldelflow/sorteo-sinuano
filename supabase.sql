-- ====================================================================
-- SCRIPT SQL PARA SUPABASE (PostgreSQL)
-- Proyecto: Gran Rifa Sinuano Noche 2026
-- Diseñado para: Supabase SQL Editor
-- Compatible 100% con Prisma ORM y Next.js
-- ====================================================================

-- 1. Eliminar tablas previas si existen (limpieza)
DROP TABLE IF EXISTS "Numero" CASCADE;
DROP TABLE IF EXISTS "Order" CASCADE;
DROP TABLE IF EXISTS "SorteoConfig" CASCADE;

-- 2. TABLA: SorteoConfig (Configuración general del sorteo)
CREATE TABLE "SorteoConfig" (
    "id" TEXT PRIMARY KEY DEFAULT 'default',
    "title" TEXT NOT NULL DEFAULT 'Gran Rifa de Fin de Año - Sinuano Noche',
    "description" TEXT NOT NULL DEFAULT 'Gana una espectacular Moto Yamaha NMAX 0km o $15,000,000 COP en Efectivo con los números oficiales de la Lotería Sinuano Noche.',
    "pricePerNumber" DOUBLE PRECISION NOT NULL DEFAULT 25000,
    "targetDate" TIMESTAMPTZ NOT NULL DEFAULT '2026-12-31 22:30:00+00',
    "lotteryName" TEXT NOT NULL DEFAULT 'Lotería Sinuano Noche',
    "nequiNumber" TEXT NOT NULL DEFAULT '300 123 4567',
    "nequiName" TEXT NOT NULL DEFAULT 'Organizador Sorteos',
    "nequiQrUrl" TEXT,
    "winningNumber" TEXT,
    "prizeDescription" TEXT NOT NULL DEFAULT 'Moto Yamaha NMAX 0km o $15.000.000 COP en Efectivo',
    "totalNumbers" INTEGER NOT NULL DEFAULT 1000,
    "adminPin" TEXT NOT NULL DEFAULT '1234',
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. TABLA: Order (Órdenes de compra y comprobantes Nequi)
CREATE TABLE "Order" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "code" TEXT UNIQUE NOT NULL,
    "buyerName" TEXT NOT NULL,
    "buyerPhone" TEXT NOT NULL,
    "buyerEmail" TEXT,
    "totalAmount" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDIENTE', -- PENDIENTE, APROBADO, RECHAZADO
    "paymentProofUrl" TEXT,
    "paymentReference" TEXT,
    "adminNotes" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TABLA: Numero (Los 1,000 números de la rifa)
CREATE TABLE "Numero" (
    "id" SERIAL PRIMARY KEY,
    "numero" TEXT UNIQUE NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DISPONIBLE', -- DISPONIBLE, RESERVADO, VENDIDO
    "reservedUntil" TIMESTAMPTZ,
    "orderId" TEXT REFERENCES "Order"("id") ON DELETE SET NULL,
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Índices para máxima velocidad de consulta
CREATE INDEX IF NOT EXISTS idx_numero_status ON "Numero"("status");
CREATE INDEX IF NOT EXISTS idx_numero_orderId ON "Numero"("orderId");
CREATE INDEX IF NOT EXISTS idx_order_code ON "Order"("code");
CREATE INDEX IF NOT EXISTS idx_order_status ON "Order"("status");

-- 6. Desactivar RLS para permitir conexión directa con Prisma / API
ALTER TABLE "SorteoConfig" DISABLE ROW LEVEL SECURITY;
ALTER TABLE "Order" DISABLE ROW LEVEL SECURITY;
ALTER TABLE "Numero" DISABLE ROW LEVEL SECURITY;

-- ====================================================================
-- INSERCIÓN DE DATOS INICIALES
-- ====================================================================

-- Configuración Inicial
INSERT INTO "SorteoConfig" (
    "id", "title", "description", "pricePerNumber", "targetDate", 
    "lotteryName", "nequiNumber", "nequiName", "prizeDescription", 
    "totalNumbers", "adminPin"
) VALUES (
    'default',
    'Gran Rifa de Fin de Año - Sinuano Noche',
    'Gana una espectacular Moto Yamaha NMAX 0km o $15,000,000 COP en Efectivo con los números oficiales de la Lotería Sinuano Noche.',
    25000,
    '2026-12-31 22:30:00+00',
    'Lotería Sinuano Noche',
    '300 123 4567',
    'Tu Nombre / Rifa Oficial',
    'Moto Yamaha NMAX 0km o $15.000.000 COP en Efectivo',
    1000,
    '1234'
) ON CONFLICT ("id") DO NOTHING;

-- Generación automática de los 1,000 números: 0000 al 0999 en un solo segundo
INSERT INTO "Numero" ("numero", "status", "updatedAt")
SELECT 
    LPAD(i::text, 4, '0') AS "numero",
    'DISPONIBLE' AS "status",
    NOW() AS "updatedAt"
FROM generate_series(0, 999) AS i
ON CONFLICT ("numero") DO NOTHING;

-- Agregar también el número 1000
INSERT INTO "Numero" ("numero", "status", "updatedAt")
VALUES ('1000', 'DISPONIBLE', NOW())
ON CONFLICT ("numero") DO NOTHING;