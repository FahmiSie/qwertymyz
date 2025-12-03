/*
  Warnings:

  - You are about to alter the column `semester` on the `matakuliah` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Enum(EnumId(4))`.
  - You are about to alter the column `semester` on the `penjadwalan` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Enum(EnumId(4))`.

*/
-- AlterTable
ALTER TABLE `matakuliah` MODIFY `semester` ENUM('GANJIL', 'GENAP') NOT NULL;

-- AlterTable
ALTER TABLE `penjadwalan` MODIFY `semester` ENUM('GANJIL', 'GENAP') NOT NULL;
