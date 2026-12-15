-- Script migrasi untuk menandai riwayat perawatan/pembersihan tanpa reset reminder
ALTER TABLE "Replacements" ADD COLUMN IF NOT EXISTS "is_maintenance_only" BOOLEAN NOT NULL DEFAULT false;
