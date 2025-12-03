import { PartialType } from "@nestjs/mapped-types";
import { CreatePenjadwalanDto } from "./create-penjadwalan.dto";
import { IsEnum, IsOptional } from "class-validator";
import { Semester } from "@prisma/client";

export class UpdatePenjadwalanDto extends PartialType(CreatePenjadwalanDto) {
  @IsEnum(Semester)
  @IsOptional()
  semester?: Semester;
}
