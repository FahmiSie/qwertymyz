import { IsArray, ArrayNotEmpty, IsInt, IsNotEmpty } from 'class-validator';

export class PilihMatakuliahDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  id_penjadwalan: number[];

  @IsNotEmpty()
  nim : string;
}