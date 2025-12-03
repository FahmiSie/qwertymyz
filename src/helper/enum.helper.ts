import { Semester } from "@prisma/client";

export function toEnumSemester(value: number | Semester): Semester {
  if (typeof value === "number") {
    if (value % 2 === 1) return Semester.GANJIL;
    if (value % 2 === 0) return Semester.GENAP;
    throw new Error(`Semester number ${value} tidak valid`);
  }
  return value;
}
