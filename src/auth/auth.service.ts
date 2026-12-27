import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  async registerDto(registerDto: RegisterDto) {
    const user = await this.usersService.create(registerDto);
    return { success: true, data: user };
  }
}
