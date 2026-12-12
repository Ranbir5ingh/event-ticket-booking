import { ApiProperty } from "@nestjs/swagger";
import { IsISO8601, IsInt, IsNotEmpty, IsNumber, IsString, Min } from "class-validator";

export class CreateEventDto {
  @ApiProperty() @IsString() @IsNotEmpty() eventCode!: string;
  @ApiProperty() @IsString() @IsNotEmpty() name!: string;
  @ApiProperty() @IsString() @IsNotEmpty() venue!: string;
  @ApiProperty({ example: "concert" }) @IsString() @IsNotEmpty() category!: string;
  @ApiProperty({ example: "2027-01-15T18:30:00.000Z" }) @IsISO8601() dateTime!: string;
  @ApiProperty({ example: 2500 }) @IsNumber() @Min(0) ticketPrice!: number;
  @ApiProperty({ example: 100 }) @IsInt() @Min(0) seatsAvailable!: number;
}
