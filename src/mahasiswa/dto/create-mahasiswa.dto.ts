import { IsString, IsEmail, IsNotEmpty, IsInt, MinLength, IsOptional, IsEnum } from 'class-validator';
import { JenisKelamin } from '@prisma/client';

export class CreateMahasiswaDto {
  @IsString()
  @IsNotEmpty({ message: 'NIM tidak boleh kosong' })
  nim: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama tidak boleh kosong' })
  nama: string;

  @IsEmail()
  @IsNotEmpty({ message: 'Email tidak boleh kosong' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Jurusan tidak boleh kosong' })
  jurusan: string;

  @IsInt()
  angkatan: number;

  @IsString()
  @IsNotEmpty()
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password: string;

  @IsEnum(JenisKelamin, { message: 'Jenis kelamin harus L atau P' })
  jenis_kelamin?: JenisKelamin;

  @IsString()
  @IsOptional()
  alamat?: string;
}