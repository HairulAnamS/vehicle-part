-- Script migrasi untuk fitur pencatatan transaksi BBM per kendaraan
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
