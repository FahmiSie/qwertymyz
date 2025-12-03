import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMahasiswaDto } from './dto/create-mahasiswa.dto';
import { UpdateMahasiswaDto } from './dto/update-mahasiswa.dto';
import * as bcrypt from 'bcrypt';
import { PilihMatakuliahDto } from './dto/pilih-matakuliah.dto';

@Injectable()
export class MahasiswaService {
  constructor(private prisma: PrismaService) {}

  // ========================================================
  //                PILIH MATAKULIAH / KRS
  // ========================================================
  async pilihMatakuliah(nim: string, dto: PilihMatakuliahDto) {
    const { id_penjadwalan } = dto;

    // 1. Cek mahasiswa
    const mahasiswa = await this.prisma.mahasiswa.findUnique({
      where: { nim },
    });

    if (!mahasiswa) {
      return {
        status: 'error',
        message: 'Mahasiswa tidak ditemukan',
      };
    }

    // 2. Ambil jadwal berdasarkan id_penjadwalan
    const jadwalDipilih = await this.prisma.penjadwalan.findMany({
      where: { id: { in: id_penjadwalan } },
      include: { matakuliah: true },
    });

    if (jadwalDipilih.length !== id_penjadwalan.length) {
      return {
        status: 'error',
        message: 'ID penjadwalan tidak valid',
      };
    }

    // ========================================================
    //                CEK JADWAL BENTROK
    // ========================================================
    for (let i = 0; i < jadwalDipilih.length; i++) {
      for (let j = i + 1; j < jadwalDipilih.length; j++) {
        const a = jadwalDipilih[i];
        const b = jadwalDipilih[j];

        if (a.hari === b.hari) {
          const bentrok =
            a.jam_mulai < b.jam_selesai && b.jam_mulai < a.jam_selesai;

          if (bentrok) {
            return {
              status: 'error',
              message: `Jadwal bentrok pada hari ${a.hari} antara ${a.jam_mulai}-${a.jam_selesai} dan ${b.jam_mulai}-${b.jam_selesai}`,
            };
          }
        }
      }
    }

    // ========================================================
    //               HITUNG TOTAL SKS
    // ========================================================
    const totalSKS = jadwalDipilih.reduce(
      (acc, jadwal) => acc + jadwal.matakuliah.sks,
      0,
    );

    if (totalSKS < 15) {
      return {
        status: 'error',
        message: 'Total SKS kurang dari 15. Silakan tambah matakuliah.',
      };
    }

    if (totalSKS > 23) {
      return {
        status: 'error',
        message: 'Total SKS melebihi 23. Silakan kurangi matakuliah.',
      };
    }

    // ========================================================
    //               SIMPAN (hindari duplikasi)
    // ========================================================
    for (const idJadwal of id_penjadwalan) {
      const exist = await this.prisma.mahasiswaMatakuliah.findUnique({
        where: {
          nim_id_penjadwalan: {
            nim,
            id_penjadwalan: idJadwal,
          },
        },
      });

      if (!exist) {
        await this.prisma.mahasiswaMatakuliah.create({
          data: { nim, id_penjadwalan: idJadwal },
        });
      }
    }

    // ========================================================
    //                 SUCCESS RESPONSE
    // ========================================================
    return {
      status: 'success',
      message: 'KRS berhasil disimpan',
      data: {
        mahasiswa_id: nim,
        matakuliah_ids: id_penjadwalan,
        total_sks: totalSKS,
      },
    };
  }

  // ========================================================
  //                  GET JADWAL MAHASISWA
  // ========================================================
  async getJadwalMahasiswa(nim: string) {
    const jadwal = await this.prisma.mahasiswaMatakuliah.findMany({
      where: { nim },
      include: {
        penjadwalan: {
          include: {
            matakuliah: true,
            dosen: true,
          },
        },
      },
    });

    return {
      status: 'success',
      message: 'Jadwal mahasiswa berhasil diambil',
      data: jadwal,
    };
  }

  // ========================================================
  //                CRUD MAHASISWA (tetap sama)
  // ========================================================
  async create(createMahasiswaDto: CreateMahasiswaDto) {
    const { password, ...mahasiswaData } = createMahasiswaDto;

    try {
      const hashedPassword = await bcrypt.hash(password, 10);

      const result = await this.prisma.$transaction(async (prisma) => {
        const mahasiswa = await prisma.mahasiswa.create({
          data: mahasiswaData,
        });

        await prisma.user.create({
          data: {
            username: mahasiswaData.nim,
            password: hashedPassword,
            role: 'MAHASISWA',
            nim: mahasiswaData.nim,
          },
        });

        return mahasiswa;
      });

      return {
        success: true,
        message: 'Data mahasiswa berhasil ditambahkan',
        data: result,
      };
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('NIM atau email sudah terdaftar');
      }
      throw error;
    }
  }

  async findAll() {
    const mahasiswa = await this.prisma.mahasiswa.findMany();

    return {
      success: true,
      message: 'Data mahasiswa berhasil diambil',
      data: mahasiswa,
    };
  }

  async update(nim: string, updateMahasiswaDto: UpdateMahasiswaDto) {
    try {
      const mahasiswa = await this.prisma.mahasiswa.update({
        where: { nim },
        data: updateMahasiswaDto,
      });

      return {
        success: true,
        message: 'Data mahasiswa berhasil diubah',
        data: mahasiswa,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Mahasiswa tidak ditemukan');
      }
      throw error;
    }
  }

  async remove(nim: string) {
    try {
      await this.prisma.$transaction(async (prisma) => {
        await prisma.user.delete({ where: { nim } });
        await prisma.mahasiswa.delete({ where: { nim } });
      });

      return {
        success: true,
        message: 'Data mahasiswa berhasil dihapus',
      };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Mahasiswa tidak ditemukan');
      }
      throw error;
    }
  }
}
