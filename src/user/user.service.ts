import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

const saltOrRounds = 10;
@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    // 1- check email exist
    const emailExist = await this.prisma.user.findUnique({
      where: {
        email: createUserDto.email,
      },
    });
    if (emailExist) {
      throw new BadRequestException('email is already exist');
    }

    // 2- check role exist
    const roleExist = await this.prisma.role.findUnique({
      where: {
        id: createUserDto.roleId,
      },
    });
    if (!roleExist) {
      throw new BadRequestException('role not found');
    }

    // 3- password
    const hash = await bcrypt.hash(createUserDto.password, saltOrRounds);

    const createUser = await this.prisma.user.create({
      data: {
        username: createUserDto.username,
        email: createUserDto.email,
        roleId: createUserDto.roleId,
        password: hash,
      },
      select: {
        id: true,
        username: true,
        email: true,
        roleId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return {
      status: 201,
      message: 'user created successfully',
      data: createUser,
    };
  }

  async findAll() {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        roleId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return {
      status: 200,
      message: 'users retrieved successfully',
      data: users,
    };
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
