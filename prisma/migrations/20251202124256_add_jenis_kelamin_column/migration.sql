/*
  Warnings:

  - You are about to drop the column `alamat` on the `mahasiswa` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX `mahasiswa_email_key` ON `mahasiswa`;

-- AlterTable
ALTER TABLE `mahasiswa` DROP COLUMN `alamat`,
    ADD COLUMN `password` VARCHAR(191) NULL;
