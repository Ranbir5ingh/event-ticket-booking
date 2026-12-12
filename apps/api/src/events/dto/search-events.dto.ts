import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsISO8601, IsNumberString, IsOptional, IsString } from "class-validator";

export class SearchEventsDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() venue?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() category?: string;
  @ApiPropertyOptional() @IsOptional() @IsISO8601() dateFrom?: string;
  @ApiPropertyOptional() @IsOptional() @IsISO8601() dateTo?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumberString() priceMin?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumberString() priceMax?: string;
}
