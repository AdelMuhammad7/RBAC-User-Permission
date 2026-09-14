import type { Permission } from "./permissionTypes";

export interface RolePermission {
  id: string;
  permission: Permission;
}

export interface Roles {
  id: string;
  name: string;
  isProtected: boolean;
  createdAt: string;
  updatedAt: string;
  permissions: RolePermission[];
}

export interface ResponseRoles {
  message: string;
  status: number;
  data: Roles;
}

export interface GetAllRolesResponse {
  status: number;
  message: string;
  data: Roles[];
}
