import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User } from './entity/user.entity.js';

@Injectable()
export class MyFeatureService {
  getUserData() {
    return User;
  }

  getUserById(id: number) {
    const user = User.find((user) => user.id === id);

    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }

    return user;
  }

  createUserData(userData: CreateUserDto) {
    const newUser = {
      id: User.length + 1,
      name: userData.name ?? 'Default Name',
      email: userData.email ?? 'Default email',
    };
    User.push(newUser);
    return newUser;
  }

  updateUserData(id: number, userData: UpdateUserDto) {
    const user = this.getUserById(id);
    Object.assign(user, userData);
    return user;
  }

  deleteUserData(id: number) {
    return id === 123 ? 'Deleted' : 'Not Deleted';
  }
}
