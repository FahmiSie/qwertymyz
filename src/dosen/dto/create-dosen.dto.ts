import { IsString, IsEmail, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { JenisKelamin } from '@prisma/client';

export class CreateDosenDto {
  @IsString()
  @IsNotEmpty({ message: 'NIDN tidak boleh kosong' })
  nidn: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama tidak boleh kosong' })
  nama: string;

  @IsEmail()
  @IsNotEmpty({ message: 'Email tidak boleh kosong' })
  email: string;

  @IsString()
  @IsOptional()
  no_telp?: string;

  @IsEnum(JenisKelamin, { message: 'Jenis kelamin harus L atau P' })
  @IsOptional()
  jenis_kelamin?: JenisKelamin;

  @IsString()
  @IsOptional()
  alamat?: string;
}