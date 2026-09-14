import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";

import { getAllPermissions } from "@/slices/permissionSlice";
import { getUserById, updateUserPermissions } from "@/slices/userSlice";

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function UserDetails() {
  const { id } = useParams<{ id: string }>();

  const dispatch = useAppDispatch();

  const { user, loading } = useAppSelector((state) => state.user);

  const { permissions } = useAppSelector((state) => state.permission);

  /*
    هنا بنخزن الـ Effective Permissions الحالية

    مثال:
    {
      "permission-id-1": true,
      "permission-id-2": false
    }
  */
  const [selectedPermissions, setSelectedPermissions] = useState<
    Record<string, boolean>
  >({});

  /*
    أول ما الصفحة تفتح:
    1- هات بيانات اليوزر
    2- هات كل permissions الموجودة في السيستم
  */
  useEffect(() => {
    if (!id) return;

    dispatch(getUserById(id));
    dispatch(getAllPermissions());
  }, [dispatch, id]);

  /*
    حساب الـ Effective Permissions

    Priority:
    User Override
         ↓
    Role Permission
  */
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!user || !permissions) return;

      const values: Record<string, boolean> = {};

      permissions.forEach((permission) => {
        /*
        هل الـ Role بتاع اليوزر عنده الـ Permission دي؟
      */
        const hasRolePermission = user.rolePermissions.some(
          (item) => item.id === permission.id
        );

        /*
        هل فيه Override مخصوص لليوزر؟
      */
        const override = user.permissionOverrides.find(
          (item) => item.permission.id === permission.id
        );

        /*
        لو فيه override
        استخدم قيمته

        غير كده
        استخدم قيمة الـ role
      */
        values[permission.id] = override?.allowed ?? hasRolePermission;
      });

      setSelectedPermissions(values);
    }, 0);

    return () => clearTimeout(timeout);
  }, [user, permissions]);

  /*
    تغيير Switch
  */
  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    setSelectedPermissions((prev) => ({
      ...prev,
      [permissionId]: checked,
    }));
  };

  /*
    إرسال كل permissions للـ backend

    الـ Backend نفسه هيقرر:
    - يعمل override
    - يحدث override
    - يحذف override لو القيمة رجعت زي الـ Role
  */
  const handleSubmit = async () => {
    if (!id) return;

    const permissionsPayload = Object.entries(selectedPermissions).map(
      ([permissionId, allowed]) => ({
        permissionId,
        allowed,
      })
    );

    try {
      await dispatch(
        updateUserPermissions({
          userId: id,
          permissions: permissionsPayload,
        })
      ).unwrap();

      toast.add({
        title: "Success",
        description: "User permissions updated successfully",
      });

      /*
        نجيب اليوزر تاني
        عشان permissionOverrides تتحدث
      */
      await dispatch(getUserById(id));
    } catch (error) {
      toast.add({
        title: "Error",
        description:
          typeof error === "string"
            ? error
            : "Failed to update user permissions",
      });
    }
  };

  /*
    Loading
  */
  if (loading && !user) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  /*
    User not found
  */
  if (!user) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-muted-foreground">User not found</p>
      </div>
    );
  }

  /*
    تجميع كل Permissions الموجودة في السيستم
    حسب Resource

    مثال:
    {
      USER: [...],
      PRODUCT: [...],
      CUSTOMER: [...]
    }
  */
  const groupedPermissions = permissions.reduce((acc, permission) => {
    const resource = permission.resource;

    if (!acc[resource]) {
      acc[resource] = [];
    }

    acc[resource].push(permission);

    return acc;
  }, {} as Record<string, typeof permissions>);

  return (
    <div className="space-y-5">
      {/* ========================= */}
      {/* USER INFORMATION */}
      {/* ========================= */}

      <div className="border rounded-2xl p-5">
        <div className="flex justify-between items-center mb-5">
          <div>
            <h2 className="text-xl font-bold">User Details</h2>

            <p className="text-sm text-muted-foreground">
              View and manage user permissions
            </p>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="px-8 text-white uppercase cursor-pointer">
            {loading ? "Saving..." : "Save Permissions"}
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Username */}
          <div className="bg-muted rounded-xl p-4">
            <p className="text-sm text-muted-foreground">Username</p>

            <p className="font-semibold mt-1">{user.username}</p>
          </div>

          {/* Email */}
          <div className="bg-muted rounded-xl p-4">
            <p className="text-sm text-muted-foreground">Email</p>

            <p className="font-semibold mt-1">{user.email}</p>
          </div>

          {/* Role */}
          <div className="bg-muted rounded-xl p-4">
            <p className="text-sm text-muted-foreground">Role</p>

            <p className="font-semibold text-primary uppercase mt-1">
              {user.role.name}
            </p>
          </div>
        </div>
      </div>

      {/* ========================= */}
      {/* PERMISSIONS */}
      {/* ========================= */}

      <div className="border rounded-2xl p-5">
        <div className="mb-5">
          <h2 className="text-xl font-bold">User Permissions</h2>

          <p className="text-sm text-muted-foreground">
            Permissions inherited from{" "}
            <span className="font-semibold text-primary uppercase">
              {user.role.name}
            </span>{" "}
            with individual user overrides.
          </p>
        </div>

        {Object.keys(groupedPermissions).length === 0 ? (
          <p className="text-muted-foreground">No permissions found.</p>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(groupedPermissions).map(
              ([resource, resourcePermissions]) => (
                <div
                  key={resource}
                  className="border rounded-xl p-3 bg-background">
                  {/* Resource Name */}

                  <h3 className="font-semibold text-[16px] text-primary mb-3">
                    {resource}
                  </h3>

                  {/* Actions */}

                  <div className="grid grid-cols-2 gap-2">
                    {resourcePermissions.map((permission) => {
                      const isChecked =
                        selectedPermissions[permission.id] ?? false;

                      /*
                          هل الصلاحية جاية من الـ Role؟
                        */
                      const inheritedFromRole = user.rolePermissions.some(
                        (item) => item.id === permission.id
                      );

                      /*
                          هل فيه User Override؟
                        */
                      const override = user.permissionOverrides.find(
                        (item) => item.permission.id === permission.id
                      );

                      return (
                        <div
                          key={permission.id}
                          className="
                              px-3
                              py-2
                              bg-muted
                              rounded-lg
                              flex
                              items-center
                              justify-between
                              gap-2
                              hover:bg-accent
                              duration-300
                            ">
                          <div className="flex items-center gap-2">
                            <Switch
                              id={permission.id}
                              checked={isChecked}
                              onCheckedChange={(checked) =>
                                handlePermissionChange(permission.id, checked)
                              }
                            />

                            <Label
                              htmlFor={permission.id}
                              className="cursor-pointer">
                              {permission.action}
                            </Label>
                          </div>

                          {/* Optional indicator */}
                          {override ? (
                            <span className="text-[10px] text-orange-500">
                              Override
                            </span>
                          ) : inheritedFromRole ? (
                            <span className="text-[10px] text-muted-foreground">
                              Role
                            </span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDetails;
