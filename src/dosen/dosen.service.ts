import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateDosenDto } from './dto/create-dosen.dto';
import { UpdateDosenDto } from './dto/update-dosen.dto';

@Injectable()
export class DosenService {
  constructor(private prisma: PrismaService) {}

  async create(createDosenDto: CreateDosenDto) {
    try {
      const dosen = await this.prisma.dosen.create({
        data: createDosenDto,
      });

      return {
        success: true,
        message: 'Data dosen berhasil ditambahkan',
        data: dosen,
      };
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('NIDN atau email sudah terdaftar');
      }
      throw error;
    }
  }

  async findAll() {
    const dosen = await this.prisma.dosen.findMany();

    return {
      success: true,
      message: 'Data dosen berhasil diambil',
      data: dosen,
    };
  }

  async update(nidn: string, updateDosenDto: UpdateDosenDto) {
    try {
      const dosen = await this.prisma.dosen.update({
        where: { nidn },
        data: updateDosenDto,
      });

      return {
        success: true,
        message: 'Data dosen berhasil diubah',
        data: dosen,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Dosen tidak ditemukan');
      }
      throw error;
    }
  }

  async remove(nidn: string) {
    try {
      await this.prisma.dosen.delete({
        where: { nidn },
      });

      return {
        success: true,
        message: 'Data dosen berhasil dihapus',
      };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Dosen tidak ditemukan');
      }
      throw error;
    }
  }
  async findOne(nidn: string) {
  const dosen = await this.prisma.dosen.findUnique({
    where: { nidn },
    include: {
      penjadwalan: true,
    }
  });

  if (!dosen) {
    throw new NotFoundException('Dosen tidak ditemukan');
  }

  return {
    success: true,
    message: 'Data dosen berhasil diambil',
    data: dosen,
  };
}
}
