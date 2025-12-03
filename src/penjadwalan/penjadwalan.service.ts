import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePenjadwalanDto } from './dto/create-penjadwalan.dto';
import { UpdatePenjadwalanDto } from './dto/update-penjadwalan.dto';

function isOverlap(startA: string, endA: string, startB: string, endB: string) {
  return startA < endB && endA > startB;
}

@Injectable()
export class PenjadwalanService {
  constructor(private prisma: PrismaService) {}

  // ==========================
  // CREATE PENJADWALAN
  // ==========================
  async create(dto: CreatePenjadwalanDto) {
    const { id_matakuliah, nidn, hari, jam_mulai, jam_selesai, ruangan, tahun_ajaran, semester } = dto;

    // ==========================
    // 1. VALIDASI MATAKULIAH ADA
    // ==========================
    const matakuliah = await this.prisma.matakuliah.findUnique({
      where: { id_matakuliah }
    });

    if (!matakuliah) {
      throw new NotFoundException(`Matakuliah dengan ID ${id_matakuliah} tidak ditemukan`);
    }

    // ==========================
    // 2. VALIDASI DOSEN ADA
    // ==========================
    const dosen = await this.prisma.dosen.findUnique({
      where: { nidn }
    });

    if (!dosen) {
      throw new NotFoundException(`Dosen dengan NIDN ${nidn} tidak ditemukan`);
    }

    // ==========================
    // 3. CEK JADWAL BENTROK
    // ==========================
    const jadwalBentrok = await this.prisma.penjadwalan.findMany({
      where: {
        hari,
        tahun_ajaran,
        semester,
        OR: [
          { ruangan },
          { nidn }
        ]
      }
    });

    for (const jd of jadwalBentrok) {
      if (isOverlap(jam_mulai, jam_selesai, jd.jam_mulai, jd.jam_selesai)) {
        throw new BadRequestException(
          `Jadwal bentrok dengan matakuliah ${jd.id_matakuliah} pada hari ${jd.hari} jam ${jd.jam_mulai}-${jd.jam_selesai}`
        );
      }
    }

    // ==========================
    // 4. SIMPAN DATA
    // ==========================
    try {
      const penjadwalan = await this.prisma.penjadwalan.create({
        data: dto,
        include: {
          matakuliah: true,
          dosen: true,
        },
      });

      return {
        success: true,
        message: 'Penjadwalan berhasil ditambahkan',
        data: penjadwalan,
      };

    } catch (error) {
      if (error.code === 'P2003') {
        throw new NotFoundException('Matakuliah atau Dosen tidak valid (foreign key error)');
      }
      throw error;
    }
  }

  // ==========================
  // GET ALL
  // ==========================
  async findAll() {
    const penjadwalan = await this.prisma.penjadwalan.findMany({
      include: {
        matakuliah: true,
        dosen: true,
      },
    });

    return {
      success: true,
      message: 'Data penjadwalan berhasil diambil',
      data: penjadwalan,
    };
  }

  // ==========================
  // GET BY ID
  // ==========================
  async findOne(id: number) {
    const penjadwalan = await this.prisma.penjadwalan.findUnique({
      where: { id },
      include: { matakuliah: true, dosen: true },
    });

    if (!penjadwalan) {
      throw new NotFoundException('Penjadwalan tidak ditemukan');
    }

    return {
      success: true,
      message: 'Data penjadwalan berhasil diambil',
      data: penjadwalan,
    };
  }

  // ==========================
  // UPDATE
  // ==========================
  async update(id: number, dto: UpdatePenjadwalanDto) {
    const existing = await this.prisma.penjadwalan.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Penjadwalan tidak ditemukan");

    const merged = { ...existing, ...dto };

    // CEK BENTROK
    const jadwalBentrok = await this.prisma.penjadwalan.findMany({
      where: {
        id: { not: id },
        hari: merged.hari,
        tahun_ajaran: merged.tahun_ajaran,
        semester: merged.semester,
        OR: [
          { ruangan: merged.ruangan },
          { nidn: merged.nidn }
        ]
      }
    });

    for (const jd of jadwalBentrok) {
      if (isOverlap(merged.jam_mulai, merged.jam_selesai, jd.jam_mulai, jd.jam_selesai)) {
        throw new BadRequestException(
          `Jadwal bentrok dengan ${jd.id_matakuliah} (${jd.jam_mulai}-${jd.jam_selesai})`
        );
      }
    }

    const updated = await this.prisma.penjadwalan.update({
      where: { id },
      data: dto,
      include: {
        matakuliah: true,
        dosen: true,
      },
    });

    return {
      success: true,
      message: 'Penjadwalan berhasil diubah',
      data: updated,
    };
  }

  // ==========================
  // DELETE
  // ==========================
  async remove(id: number) {
    try {
      await this.prisma.penjadwalan.delete({
        where: { id },
      });

      return {
        success: true,
        message: 'Penjadwalan berhasil dihapus',
      };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Penjadwalan tidak ditemukan');
      }
      throw error;
    }
  }
}
