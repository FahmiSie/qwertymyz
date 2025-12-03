import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMahasiswaDto } from './dto/create-mahasiswa.dto';
import { UpdateMahasiswaDto } from './dto/update-mahasiswa.dto';
import { PilihMatakuliahDto } from './dto/pilih-matakuliah.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class MahasiswaService {
  constructor(private prisma: PrismaService) {}

  async create(createMahasiswaDto: CreateMahasiswaDto) {
    const { password, ...mahasiswaData } = createMahasiswaDto;

    try {
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create mahasiswa and user in transaction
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
        await prisma.user.delete({
          where: { nim },
        });

        await prisma.mahasiswa.delete({
          where: { nim },
        });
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

  async pilihMatakuliah(nim: string, pilihMatakuliahDto: PilihMatakuliahDto) {
    const { id_penjadwalan } = pilihMatakuliahDto;

    // Get jadwal details
    const jadwalList = await this.prisma.penjadwalan.findMany({
      where: { id: { in: id_penjadwalan } },
      include: { matakuliah: true },
    });

    if (jadwalList.length !== id_penjadwalan.length) {
      throw new NotFoundException('Beberapa jadwal tidak ditemukan');
    }

    // Validasi total SKS
    const totalSks = jadwalList.reduce((sum, jadwal) => sum + jadwal.matakuliah.sks, 0);

    if (totalSks < 15) {
      return {
        success: false,
        message: `Total SKS kurang dari 15. Total SKS Anda: ${totalSks}`,
      };
    }

    if (totalSks > 23) {
      return {
        success: false,
        message: `Total SKS melebihi 23. Total SKS Anda: ${totalSks}`,
      };
    }

    // Validasi bentrok jadwal
    for (let i = 0; i < jadwalList.length; i++) {
      for (let j = i + 1; j < jadwalList.length; j++) {
        const jadwal1 = jadwalList[i];
        const jadwal2 = jadwalList[j];

        if (jadwal1.hari === jadwal2.hari) {
          const isBentrok = this.checkTimeConflict(
            jadwal1.jam_mulai,
            jadwal1.jam_selesai,
            jadwal2.jam_mulai,
            jadwal2.jam_selesai,
          );

          if (isBentrok) {
            return {
              success: false,
              message: `Jadwal bentrok pada hari ${jadwal1.hari}: ${jadwal1.matakuliah.nama_mk} (${jadwal1.jam_mulai}-${jadwal1.jam_selesai}) dengan ${jadwal2.matakuliah.nama_mk} (${jadwal2.jam_mulai}-${jadwal2.jam_selesai})`,
            };
          }
        }
      }
    }

    // Hapus pilihan lama dan insert baru
    await this.prisma.$transaction(async (prisma) => {
      await prisma.mahasiswaMatakuliah.deleteMany({
        where: { nim },
      });

      await prisma.mahasiswaMatakuliah.createMany({
        data: id_penjadwalan.map((id) => ({
          nim,
          id_penjadwalan: id,
        })),
      });
    });

    return {
      success: true,
      message: 'Matakuliah berhasil dipilih',
      data: { total_sks: totalSks },
    };
  }

  private checkTimeConflict(
    start1: string,
    end1: string,
    start2: string,
    end2: string,
  ): boolean {
    const toMinutes = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };

    const start1Min = toMinutes(start1);
    const end1Min = toMinutes(end1);
    const start2Min = toMinutes(start2);
    const end2Min = toMinutes(end2);

    return (
      (start1Min < end2Min && end1Min > start2Min) ||
      (start2Min < end1Min && end2Min > start1Min)
    );
  }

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

    if (jadwal.length === 0) {
      return {
        success: false,
        message: 'Belum ada matakuliah yang dipilih',
      };
    }

    const totalSks = jadwal.reduce(
      (sum, item) => sum + item.penjadwalan.matakuliah.sks,
      0,
    );

    return {
      success: true,
      message: 'Jadwal berhasil diambil',
      data: {
        jadwal: jadwal.map((item) => item.penjadwalan),
        total_sks: totalSks,
      },
    };
  }
}