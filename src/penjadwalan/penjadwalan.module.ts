import { Module } from '@nestjs/common';
import { PenjadwalanService } from './penjadwalan.service';
import { PenjadwalanController } from './penjadwalan.controller';

@Module({
  providers: [PenjadwalanService],
  controllers: [PenjadwalanController]
})
export class PenjadwalanModule {}
