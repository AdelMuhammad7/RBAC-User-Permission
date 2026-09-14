import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { RolePermissionService } from './role-permission.service';
import { CreateRolePermissionDto } from './dto/create-role-permission.dto';
import { UpdateRolePermissionDto } from './dto/update-role-permission.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Action, Resource } from '@prisma/client';

@Controller('role-permission')
export class RolePermissionController {
  constructor(private readonly rolePermissionService: RolePermissionService) {}

  @Auth(Resource.PERMISSION, Action.CREATE)
  @HttpCode(HttpStatus.CREATED)
  @Post()
  create(@Body() createRolePermissionDto: CreateRolePermissionDto) {
    return this.rolePermissionService.create(createRolePermissionDto);
  }

  @Auth(Resource.PERMISSION, Action.READ)
  @HttpCode(HttpStatus.CREATED)
  @Get()
  findAll() {
    return this.rolePermissionService.findAll();
  }

  @Get(':id')
  @Auth(Resource.PERMISSION, Action.READ)
  findOne(@Param('id') id: string) {
    return this.rolePermissionService.findOne(+id);
  }

  @Patch(':id')
  @Auth(Resource.PERMISSION, Action.UPDATE)
  update(
    @Param('id') id: string,
    @Body() updateRolePermissionDto: UpdateRolePermissionDto,
  ) {
    return this.rolePermissionService.update(+id, updateRolePermissionDto);
  }

  @Delete(':id')
  @Auth(Resource.PERMISSION, Action.DELETE)
  remove(@Param('id') id: string) {
    return this.rolePermissionService.remove(+id);
  }
}
