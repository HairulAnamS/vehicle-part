-- Script migrasi gabungan untuk Supabase (PostgreSQL)
-- Aman dijalankan berulang kali karena menggunakan IF NOT EXISTS

-- 1. Tabel FuelLogs untuk pencatatan transaksi BBM per kendaraan
CREATE TABLE IF NOT EXISTS "FuelLogs" (
  "id" UUID PRIMARY KEY,
  "vehicle_id" UUID NOT NULL REFERENCES "Vehicles"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "fuel_type" VARCHAR(255) NOT NULL,
  "liters" DOUBLE PRECISION,
  "cost" INTEGER NOT NULL DEFAULT 0,
  "km_at_refuel" INTEGER,
  "date_refueled" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "notes" TEXT,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- 2. Kolom default_interval_km pada tabel Spareparts
ALTER TABLE "Spareparts" ADD COLUMN IF NOT EXISTS "default_interval_km" INTEGER;

-- 3. Kolom is_maintenance_only pada tabel Replacements (untuk perawatan tanpa reset reminder)
ALTER TABLE "Replacements" ADD COLUMN IF NOT EXISTS "is_maintenance_only" BOOLEAN NOT NULL DEFAULT false;
