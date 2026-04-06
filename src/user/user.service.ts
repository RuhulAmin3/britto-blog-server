import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRepository } from './user.repository';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async createUser(createUserDto: CreateUserDto) {
    const isUserExist = await this.userRepository.findByEmail(
      createUserDto.email,
    );

    if (isUserExist) {
      throw new BadRequestException('User already exists with this email');
    }

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const userData = {
      ...createUserDto,
      password: hashedPassword,
    };

    const { password: _password, ...userWithoutPassword } =
      await this.userRepository.create(userData);

    return userWithoutPassword;
  }

  async loginUser(loginUserDto: { email: string; password: string }) {
    // Find user with password field included
    const user = await this.userRepository.findByEmailWithPassword(
      loginUserDto.email,
    );

    if (!user) {
      throw new BadRequestException('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      loginUserDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new BadRequestException('Invalid email or password');
    }

    // Remove password from response
    const { password: _password, ...userWithoutPassword } = user;

    // Generate JWT token
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      message: 'Login successful',
      accessToken,
      user: userWithoutPassword,
    };
  }

  async findAllUsers() {
    return await this.userRepository.findAll();
  }

  async findOneUser(id: string) {
    const user = await this.userRepository.findOneById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.findOneUser(id);

    // Hash password if it's being updated
    if (updateUserDto.password) {
      const hashedPassword = await bcrypt.hash(updateUserDto.password, 10);

      updateUserDto = {
        ...updateUserDto,
        password: hashedPassword,
      };
    }

    return await this.userRepository.update(user, updateUserDto);
  }

  async removeUser(id: string) {
    const user = await this.findOneUser(id);

    return await this.userRepository.remove(user);
  }
}
