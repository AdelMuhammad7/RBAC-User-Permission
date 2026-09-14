import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto, UpdateUserPermissionsDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Action, Resource } from '@prisma/client';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @Auth(Resource.USER, Action.CREATE)
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @Auth(Resource.USER, Action.READ)
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  @Auth(Resource.USER, Action.READ)
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch(':id/permissions')
  @Auth(Resource.USER, Action.UPDATE)
  updateUserPermissions(
    @Param('id') userId: string,
    @Body() dto: UpdateUserPermissionsDto,
  ) {
    return this.userService.updateUserPermissions(userId, dto.permissions);
  }

  @Patch(':id')
  @Auth(Resource.USER, Action.UPDATE)
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Auth(Resource.USER, Action.DELETE)
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
