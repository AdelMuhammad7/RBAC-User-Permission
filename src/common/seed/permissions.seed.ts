import { Action, Resource } from '@prisma/client';

export function makePermissions() {
  return Object.values(Resource).flatMap((resource) =>
    Object.values(Action).map((action) => ({
      key: `${resource.toLowerCase()}.${action.toLowerCase()}`,
      name: `${action} ${resource}`,
      resource,
      action,
    })),
  );
}
