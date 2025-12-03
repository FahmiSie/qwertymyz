/*
  Warnings:

  - You are about to alter the column `jenis_kelamin` on the `dosen` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Enum(EnumId(2))`.

*/
-- AlterTable
ALTER TABLE `dosen` MODIFY `jenis_kelamin` ENUM('L', 'P') NULL;

-- AlterTable
ALTER TABLE `mahasiswa` ADD COLUMN `alamat` VARCHAR(191) NULL,
    ADD COLUMN `jenis_kelamin` ENUM('L', 'P') NULL;
