import { ApiProperty } from "@nestjs/swagger";
import { IsInt, Min } from "class-validator";
export class AddSeatsDto {
  @ApiProperty({ example: 50 }) @IsInt() @Min(1) seats!: number;
}
