import type { Permission } from "./permissionTypes";

export interface UserData {
  id: string;
  username: string;
  email: string;
  roleId: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  message: string;
  data: {
    user: UserData;
    accessToken: string;
  };
}

export interface RefreshResponse {
  message: string;
  data: {
    user: UserData;
    accessToken: string;
  };
}

export interface ErrorResponse {
  statusCode: number;
  message: string;
  error: string;
}

export interface GetMe {
  id: string;
  username: string;
  email: string;
  role: {
    id: string;
    name: string;
    isProtected: boolean;
  };
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

export interface GetMeResponse {
  status: number;
  message: string;
  data: GetMe;
}