import { IsArray, IsUUID } from 'class-validator';

export class CreateRolePermissionDto {
  @IsUUID()
  roleId: string;

  @IsArray()
  @IsUUID('4', { each: true })
  permissionIds: string[];
}
