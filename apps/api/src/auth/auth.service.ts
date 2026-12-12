import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { ConflictError, NotFoundError } from "../common/domain/errors";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

export interface AuthUser { id: string; email: string; role: string; }
export interface AuthResult { token: string; user: AuthUser; }

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictError("An account with this email already exists");
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({ data: { email, passwordHash, role: dto.role ?? "USER" } });
    return this.sign(user);
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new NotFoundError("Invalid email or password");
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new NotFoundError("Invalid email or password");
    return this.sign(user);
  }

  private sign(user: { id: string; email: string; role: string }): AuthResult {
    const token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    return { token, user: { id: user.id, email: user.email, role: user.role } };
  }
}
