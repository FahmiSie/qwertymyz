import { IsString, IsNotEmpty, MinLength, IsEnum, IsOptional } from 'class-validator';
import { Role } from '@prisma/client';

export class RegisterDto {
  @IsString()
  @IsNotEmpty({ message: 'Username tidak boleh kosong' })
  username: string;

  @IsString()
  @IsNotEmpty({ message: 'Password tidak boleh kosong' })
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password: string;

  @IsEnum(Role, { message: 'Role harus ADMIN atau MAHASISWA' })
  @IsNotEmpty({ message: 'Role tidak boleh kosong' })
  role: Role;

  @IsString()
  @IsOptional()
  nim?: string; // Wajib jika role MAHASISWA
}