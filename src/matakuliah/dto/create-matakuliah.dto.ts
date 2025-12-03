import { IsString, IsNotEmpty, IsInt, Min, Max } from 'class-validator';

export class CreateMatakuliahDto {
  @IsString()
  @IsNotEmpty()
  id_matakuliah: string;

  @IsString()
  @IsNotEmpty()
  kode_mk: string;

  @IsString()
  @IsNotEmpty()
  nama_mk: string;

  @IsInt()
  @Min(1)
  @Max(15)
  sks: number;

  @IsInt()
  @Min(1)
  @Max(8)
  semester: number;
}
