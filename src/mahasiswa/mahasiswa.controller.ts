import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards } from '@nestjs/common';
import { MahasiswaService } from './mahasiswa.service';
import { CreateMahasiswaDto } from './dto/create-mahasiswa.dto';
import { UpdateMahasiswaDto } from './dto/update-mahasiswa.dto';
import { PilihMatakuliahDto } from './dto/pilih-matakuliah.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@Controller('api/mahasiswa')
export class MahasiswaController {
  constructor(private readonly mahasiswaService: MahasiswaService) {}

  // Endpoint untuk Admin
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() createMahasiswaDto: CreateMahasiswaDto) {
    return this.mahasiswaService.create(createMahasiswaDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findAll() {
    return this.mahasiswaService.findAll();
  }

  @Put(':nim')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  update(@Param('nim') nim: string, @Body() updateMahasiswaDto: UpdateMahasiswaDto) {
    return this.mahasiswaService.update(nim, updateMahasiswaDto);
  }

  @Delete(':nim')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  remove(@Param('nim') nim: string) {
    return this.mahasiswaService.remove(nim);
  }

  // Endpoint untuk Mahasiswa
  @Post('pilih-matakuliah')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MAHASISWA)
  pilihMatakuliah(
    @CurrentUser() user: any,
    @Body() pilihMatakuliahDto: PilihMatakuliahDto,
  ) {
    return this.mahasiswaService.pilihMatakuliah(user.nim, pilihMatakuliahDto);
  }

  @Post('jadwal')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.MAHASISWA)
getJadwal(@CurrentUser() user: any) {
  return this.mahasiswaService.getJadwalMahasiswa(user.nim);
}


  
}