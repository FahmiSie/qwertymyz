import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AnalisisDto } from './dto/analisis.dto';
import { Semester } from '@prisma/client';

@Injectable()
export class AnalisisService {
  constructor(private prisma: PrismaService) {}

  async getTopMatakuliahDosen(dto: AnalisisDto) {
    const { tahun_ajaran, semester, limit = 10 } = dto;

    // Validasi enum semester
    if (semester !== Semester.GANJIL && semester !== Semester.GENAP) {
      return {
        status: "error",
        message: "Semester tidak valid! Gunakan: GANJIL atau GENAP",
      };
    }

    // ======================
    // 1. ANALISIS MATAKULIAH
    // ======================
    const topMatakuliah = await this.prisma.mahasiswaMatakuliah.groupBy({
      by: ['id_penjadwalan'],
      _count: { id_penjadwalan: true },
      orderBy: { _count: { id_penjadwalan: 'desc' } },
      take: limit,
      where: {
        penjadwalan: {
          tahun_ajaran,
          semester, // karena enum → dijamin valid
        },
      },
    });

    const detailMatakuliah = await Promise.all(
      topMatakuliah.map(async (item) => {
        const jadwal = await this.prisma.penjadwalan.findUnique({
          where: { id: item.id_penjadwalan },
          include: { matakuliah: true },
        });

        if (!jadwal) {
          return {
            id_penjadwalan: item.id_penjadwalan,
            matakuliah: null,
            total_dipilih: item._count.id_penjadwalan,
          };
        }

        return {
          id_penjadwalan: item.id_penjadwalan,
          nama_matakuliah: jadwal.matakuliah.nama_mk,
          kode_mk: jadwal.matakuliah.kode_mk,
          total_dipilih: item._count.id_penjadwalan,
        };
      })
    );

    // ==================
    // 2. ANALISIS DOSEN
    // ==================
    const topDosenRaw = await this.prisma.mahasiswaMatakuliah.groupBy({
      by: ['id_penjadwalan'],
      _count: { id_penjadwalan: true },
      where: {
        penjadwalan: {
          tahun_ajaran,
          semester,
        },
      },
    });

    const dosenCounter = {}; // kumpulkan total pengambilan MK per dosen

    for (const row of topDosenRaw) {
      const jadwal = await this.prisma.penjadwalan.findUnique({
        where: { id: row.id_penjadwalan },
      });

      if (!jadwal) continue;

      if (!dosenCounter[jadwal.nidn]) {
        dosenCounter[jadwal.nidn] = 0;
      }

      dosenCounter[jadwal.nidn] += row._count.id_penjadwalan;
    }

    const sortedDosen = (Object.entries(dosenCounter) as [string, number][])
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);

    const dosenDetail: { nidn: string; nama_dosen: string; total_dipilih: number }[] = [];

    for (const [nidn, total] of sortedDosen) {
      const dosen = await this.prisma.dosen.findUnique({
        where: { nidn },
      });

      if (dosen) {
        dosenDetail.push({
          nidn,
          nama_dosen: dosen.nama,
          total_dipilih: total,
        });
      }
    }

    // ==================
    // RESPONSE
    // ==================
    return {
      status: "success",
      message: "Analisis berhasil dihasilkan",
      data: {
        tahun_ajaran,
        semester,
        top_matakuliah: detailMatakuliah,
        top_dosen: dosenDetail,
      },
    };
  }
}
