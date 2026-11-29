import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async register(registerDto: RegisterDto) {
    const { nombre, email, password } = registerDto;

    const usuarioExistente = await this.prisma.usuario.findUnique({
      where: { email },
    });

    if (usuarioExistente) {
      throw new ConflictException('El correo ya está registrado');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const usuario = await this.prisma.usuario.create({
      data: {
        nombre,
        email,
        password: passwordHash,
      },
    });

    const { password: _, ...usuarioSinPassword } = usuario;

    return usuarioSinPassword;
  }
}