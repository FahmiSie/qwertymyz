import { IsEnum, IsString } from "class-validator";
import { Semester } from "@prisma/client";

export class CreatePenjadwalanDto {
  @IsString()
  id_matakuliah: string;

  @IsString()
  nidn: string;

  @IsString()
  hari: string;

  @IsString()
  jam_mulai: string;

  @IsString()
  jam_selesai: string;

  @IsString()
  ruangan: string;

  @IsString()
  tahun_ajaran: string;

  @IsEnum(Semester)
  semester: Semester;
}
