import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEmail, IsIn, IsOptional, IsString, MinLength } from "class-validator";

export class RegisterDto {
  @ApiProperty({ example: "attendee@example.com" })
  @IsEmail()
  email!: string;

  @ApiProperty({ minLength: 6, example: "password123" })
  @IsString() @MinLength(6, { message: "Password must be at least 6 characters long" })
  password!: string;

  @ApiPropertyOptional({ enum: ["USER", "ADMIN"], default: "USER" })
  @IsOptional() @IsIn(["USER", "ADMIN"])
  role?: "USER" | "ADMIN";
}
