import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { PenjadwalanService } from './penjadwalan.service';
import { CreatePenjadwalanDto } from './dto/create-penjadwalan.dto';
import { UpdatePenjadwalanDto } from './dto/update-penjadwalan.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('api/penjadwalan')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class PenjadwalanController {
constructor(private readonly penjadwalanService: PenjadwalanService) {}
@Post()
create(@Body() createPenjadwalanDto: CreatePenjadwalanDto) {
return this.penjadwalanService.create(createPenjadwalanDto);
}
@Get()
findAll() {
return this.penjadwalanService.findAll();
}
@Get(':id')
findOne(@Param('id', ParseIntPipe) id: number) {
return this.penjadwalanService.findOne(id);
}
@Put(':id')
update(
@Param('id', ParseIntPipe) id: number,
@Body() updatePenjadwalanDto: UpdatePenjadwalanDto,
) {
return this.penjadwalanService.update(id, updatePenjadwalanDto);
}
@Delete(':id')
remove(@Param('id', ParseIntPipe) id: number) {
return this.penjadwalanService.remove(id);
}
}