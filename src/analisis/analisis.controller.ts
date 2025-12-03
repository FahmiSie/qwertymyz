import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AnalisisService } from './analisis.service';
import { AnalisisDto } from './dto/analisis.dto';

@Controller('api/analisis')
export class AnalisisController {
  constructor(private readonly analisisService: AnalisisService) {}

  @Post('top-matakuliah-dosen')
  async getTopMatakuliahDosen(@Body() dto: AnalisisDto) {
    return this.analisisService.getTopMatakuliahDosen(dto);
  }
}
