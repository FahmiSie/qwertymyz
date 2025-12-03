import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards } from '@nestjs/common';
import { MatakuliahService } from './matakuliah.service';
import { CreateMatakuliahDto } from './dto/create-matakuliah.dto';
import { UpdateMatakuliahDto } from './dto/update-matakuliah.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('api/matakuliah')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class MatakuliahController {
  constructor(private readonly matakuliahService: MatakuliahService) {}

  @Post()
  create(@Body() createMatakuliahDto: CreateMatakuliahDto) {
    return this.matakuliahService.create(createMatakuliahDto);
  }

  @Get()
  findAll() {
    return this.matakuliahService.findAll();
  }

  @Put(':id_matakuliah')
  update(
    @Param('id_matakuliah') id_matakuliah: string,
    @Body() updateMatakuliahDto: UpdateMatakuliahDto,
  ) {
    return this.matakuliahService.update(id_matakuliah, updateMatakuliahDto);
  }

  @Delete(':id_matakuliah')
  remove(@Param('id_matakuliah') id_matakuliah: string) {
    return this.matakuliahService.remove(id_matakuliah);
  }
}