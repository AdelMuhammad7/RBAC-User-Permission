import { SetMetadata } from '@nestjs/common';
import { Action, Resource } from '@prisma/client';

export const PERMISSION_KEY = 'permission';

export interface RequiredPermission {
  resource: Resource;
  action: Action;
}

export const RequirePermission = (resource: Resource, action: Action) =>
  SetMetadata(PERMISSION_KEY, { resource, action });
