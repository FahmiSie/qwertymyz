import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // ============================
  // LOGIN
  // ============================
  async login(dto: LoginDto) {
    const { username, password } = dto;

    if (!username || !password) {
      throw new BadRequestException('Username dan password harus diisi');
    }

    const user = await this.prisma.user.findUnique({
      where: { username },
      include: { mahasiswa: true },
    });

    if (!user) {
      throw new UnauthorizedException('Username atau password salah');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Username atau password salah');
    }

    const payload = {
      sub: user.id,
      role: user.role,
      username: user.username,
      nim: user.mahasiswa?.nim ?? null, // mahasiswa only
    };

    const token = this.jwtService.sign(payload);

    return {
      success: true,
      message: 'Login berhasil',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          nim: user.mahasiswa?.nim ?? null,
          nama: user.mahasiswa?.nama ?? null,
        },
      },
    };
  }

  // ============================
  // REGISTER
  // ============================
  async register(dto: RegisterDto) {
    const { username, password, role, nim } = dto;

    // Validasi role dan nim
    if (role === Role.MAHASISWA && !nim) {
      throw new BadRequestException('NIM wajib diisi untuk role MAHASISWA');
    }

    if (role === Role.ADMIN && nim) {
      throw new BadRequestException('NIM tidak boleh diisi untuk ADMIN');
    }

    // Cek apakah username sudah dipakai
    const existingUser = await this.prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      throw new ConflictException('Username sudah digunakan');
    }

    // Jika mahasiswa → pastikan NIM valid dan belum dipakai
    if (role === Role.MAHASISWA) {
      const mahasiswa = await this.prisma.mahasiswa.findUnique({
        where: { nim },
      });

      if (!mahasiswa) {
        throw new BadRequestException(
          'Data mahasiswa tidak ditemukan. Hubungi admin untuk mendaftarkan mahasiswa terlebih dahulu.',
        );
      }

      const existing = await this.prisma.user.findFirst({
        where: { mahasiswa: { nim } },
      });

      if (existing) {
        throw new ConflictException('NIM sudah terdaftar sebagai user');
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role,
        mahasiswa:
          role === Role.MAHASISWA
            ? {
                connect: {
                  nim: nim,
                },
              }
            : undefined,
      },
      include: { mahasiswa: true },
    });

    return {
      success: true,
      message: `User ${username} dengan role ${role} berhasil dibuat`,
      data: {
        id: user.id,
        username: user.username,
        role: user.role,
        nim: user.mahasiswa?.nim ?? null,
      },
    };
  }

  // ============================
  // VALIDATE USER
  // ============================
  async validateUser(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        role: true,
        mahasiswa: { select: { nim: true, nama: true } },
      },
    });
  }
}
