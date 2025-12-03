import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards } from '@nestjs/common';
import { DosenService } from './dosen.service';
import { CreateDosenDto } from './dto/create-dosen.dto';
import { UpdateDosenDto } from './dto/update-dosen.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('api/dosen')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class DosenController {
  constructor(private readonly dosenService: DosenService) {}

  @Post()
  create(@Body() createDosenDto: CreateDosenDto) {
    return this.dosenService.create(createDosenDto);
  }

  @Get()
  findAll() {
    return this.dosenService.findAll();
  }

  @Put(':nidn')
  update(@Param('nidn') nidn: string, @Body() updateDosenDto: UpdateDosenDto) {
    return this.dosenService.update(nidn, updateDosenDto);
  }

  @Delete(':nidn')
  remove(@Param('nidn') nidn: string) {
    return this.dosenService.remove(nidn);
  }

  @Get(':nidn')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findOne(@Param('nidn') nidn: string) {
    return this.dosenService.findOne(nidn);
  }
}