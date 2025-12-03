import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { DosenModule } from './dosen/dosen.module';
import { MatakuliahModule } from './matakuliah/matakuliah.module';
import { MahasiswaModule } from './mahasiswa/mahasiswa.module';
import { PenjadwalanModule } from './penjadwalan/penjadwalan.module';
import { ConfigModule } from '@nestjs/config';
import { AnalisisController } from './analisis/analisis.controller';
import { AnalisisService } from './analisis/analisis.service';


@Module({
  imports: [PrismaModule, AuthModule, DosenModule, MatakuliahModule, MahasiswaModule, PenjadwalanModule, ConfigModule.forRoot({ isGlobal: true })],
  controllers: [AppController, AnalisisController],
  providers: [AppService, AnalisisService],
})
export class AppModule {}
