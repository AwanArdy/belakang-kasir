import { Injectable, UnauthorizedException, BadRequestException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DRIZZLE } from '../database/database.module';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../database/schema';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = await this.db.query.users.findFirst({
      where: eq(schema.users.email, email),
    });

    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const payload = { 
      user_id: user.id, 
      role: user.role_id, 
      outlet_id: user.outlet_id 
    };

    return {
      user: {
        id: user.id,
        name: user.name,
        role: user.role_id,
        outlet_id: user.outlet_id,
      },
      token: this.jwtService.sign(payload),
    };
  }

  async register(registerDto: RegisterDto) {
    const { name, email, password, role_id, outlet_id: providedOutletId } = registerDto;

    const existingUser = await this.db.query.users.findFirst({
      where: eq(schema.users.email, email),
    });

    if (existingUser) {
      throw new BadRequestException('Email sudah terdaftar');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const finalOutletId = providedOutletId || uuidv4();
    const userId = uuidv4();
    const finalRoleId = role_id || 'manager';

    await this.db.insert(schema.users).values({
      id: userId,
      name,
      email,
      password: hashedPassword,
      role_id: finalRoleId,
      outlet_id: finalOutletId,
    });

    const payload = { 
      user_id: userId, 
      role: finalRoleId, 
      outlet_id: finalOutletId 
    };

    return {
      user: {
        id: userId,
        name,
        role: finalRoleId,
        outlet_id: finalOutletId,
      },
      token: this.jwtService.sign(payload),
    };
  }
}
