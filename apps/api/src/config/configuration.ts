import { plainToInstance } from "class-transformer";
import { IsNotEmpty, IsNumber, IsString, MinLength, validateSync } from "class-validator";

/** Validated environment configuration — the app refuses to boot with bad config. */
export class EnvironmentVariables {
  @IsString() @IsNotEmpty()
  DATABASE_URL!: string;

  @IsString() @MinLength(8)
  JWT_SECRET!: string;

  @IsString() @IsNotEmpty()
  JWT_EXPIRES_IN!: string;

  @IsNumber()
  PORT!: number;

  @IsString()
  CORS_ORIGINS!: string;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, {
    ...config,
    PORT: Number(config.PORT ?? 4000),
    JWT_EXPIRES_IN: config.JWT_EXPIRES_IN ?? "1d",
    CORS_ORIGINS: config.CORS_ORIGINS ?? "http://localhost:3000",
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    throw new Error("Invalid environment configuration: " + errors.map((e) => Object.values(e.constraints ?? {}).join(", ")).join("; "));
  }
  return validated;
}
