-- Script migrasi untuk menambahkan kolom default_interval_km ke tabel Spareparts
ALTER TABLE "Spareparts" ADD COLUMN IF NOT EXISTS "default_interval_km" INTEGER;
