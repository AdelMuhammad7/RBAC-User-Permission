import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { RoleService } from './role.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { Action, Resource } from '@prisma/client';

@UseGuards(JwtAuthGuard)
@Controller('role')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  @Auth(Resource.ROLE, Action.CREATE)
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.roleService.create(createRoleDto);
  }

  @Get()
  @Auth(Resource.ROLE, Action.READ)
  findAll() {
    return this.roleService.findAll();
  }

  @Get('findAllWithPermissions')
  @Auth(Resource.ROLE, Action.READ)
  findAllWithPermissions() {
    return this.roleService.findAllWithPermissions();
  }

  @Get(':id')
  @Auth(Resource.ROLE, Action.READ)
  findOne(@Param('id') id: string) {
    return this.roleService.findOne(id);
  }

  @Patch(':id')
  @Auth(Resource.ROLE, Action.UPDATE)
  update(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto) {
    return this.roleService.update(id, updateRoleDto);
  }

  @Delete(':id')
  @Auth(Resource.ROLE, Action.DELETE)
  remove(@Param('id') id: string) {
    return this.roleService.remove(id);
  }
}
