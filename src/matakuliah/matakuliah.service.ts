import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMatakuliahDto } from './dto/create-matakuliah.dto';
import { UpdateMatakuliahDto } from './dto/update-matakuliah.dto';
import { toEnumSemester } from 'src/helper/enum.helper';

@Injectable()
export class MatakuliahService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateMatakuliahDto) {
    try {
      const matakuliah = await this.prisma.matakuliah.create({
        data: {
          ...dto,
          semester: toEnumSemester(dto.semester),
        },
      });

      return {
        success: true,
        message: 'Matakuliah berhasil ditambahkan',
        data: matakuliah,
      };
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('ID Matakuliah atau Kode MK sudah terdaftar');
      }
      throw error;
    }
  }

  async findAll() {
    const matakuliah = await this.prisma.matakuliah.findMany();

    return {
      success: true,
      message: 'Data matakuliah berhasil diambil',
      data: matakuliah,
    };
  }

  async update(id_matakuliah: string, dto: UpdateMatakuliahDto) {
    try {
      const matakuliah = await this.prisma.matakuliah.update({
        where: { id_matakuliah },
        data: {
          ...dto,
          semester: dto.semester ? toEnumSemester(dto.semester) : undefined,
        },
      });

      return {
        success: true,
        message: 'Data matakuliah berhasil diubah',
        data: matakuliah,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Matakuliah tidak ditemukan');
      }
      throw error;
    }
  }

  async remove(id_matakuliah: string) {
    try {
      await this.prisma.matakuliah.delete({
        where: { id_matakuliah },
      });

      return {
        success: true,
        message: 'Matakuliah berhasil dihapus',
      };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Matakuliah tidak ditemukan');
      }
      throw error;
    }
  }
}
