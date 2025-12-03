import { IsNotEmpty, IsString, IsInt, IsOptional, Min } from 'class-validator';

export class AnalisisDto {
  @IsNotEmpty()
  @IsString()
  tahun_ajaran: string;

  @IsNotEmpty()
  @IsString()
  semester: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number = 10; // Default limit
}
