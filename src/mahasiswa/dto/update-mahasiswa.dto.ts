import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateMahasiswaDto } from './create-mahasiswa.dto';

export class UpdateMahasiswaDto extends PartialType(
  OmitType(CreateMahasiswaDto, ['password'] as const),
) {}