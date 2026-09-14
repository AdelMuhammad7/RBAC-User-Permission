import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  createRolePermission,
  getAllPermissions,
} from "@/slices/permissionSlice";
import { getAllRoles, getRoleById } from "@/slices/rolesSlice";
import { useEffect, useState } from "react";

function Setting() {
  const dispatch = useAppDispatch();

  const { roles, role } = useAppSelector((state) => state.role);
  const { permissions } = useAppSelector((state) => state.permission);

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);

  // هنا هنخزن permissions المختارة
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  useEffect(() => {
    dispatch(getAllRoles());
    dispatch(getAllPermissions());
  }, [dispatch]);

  // أول ما الـ role يتغير
  // حط permissions الخاصة بيه في selectedPermissions
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (role?.permissions) {
        const ids = role.permissions.map((item) => item.permission.id);

        setSelectedPermissions(ids);
      } else {
        setSelectedPermissions([]);
      }
    }, 0);

    return () => clearTimeout(timeout);
  }, [role]);

  const groupedPermissions = permissions?.reduce((acc, permission) => {
    const resource = permission.resource;

    if (!acc[resource]) {
      acc[resource] = [];
    }

    acc[resource].push(permission);

    return acc;
  }, {} as Record<string, typeof permissions>);

  const handleSelectRole = (roleId: string) => {
    setSelectedRoleId(roleId);
    setSelectedPermissions([]); // تصفير فوري عشان مايبقاش فيه فليكر من الرول القديم
    dispatch(getRoleById(roleId));
  };

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    setSelectedPermissions((prev) => {
      if (checked) {
        return [...prev, permissionId];
      }

      return prev.filter((id) => id !== permissionId);
    });
  };

  const handleSubmit = () => {
    if (!selectedRoleId) return;

    dispatch(
      createRolePermission({
        roleId: selectedRoleId,
        permissionIds: selectedPermissions,
      })
    ).unwrap();
    toast.add({
      title: "success",
      description: "permissions assigned successfully",
    });
  };

  return (
    <div>
      <div className="grid grid-cols-12 gap-3">
        {/* Roles */}
        <div className="col-span-2 border rounded-2xl h-[80vh] overflow-y-auto">
          <div className="p-2">
            <div className="flex justify-between items-center mb-2">
              <p className="text-[18px] font-bold">Roles</p>
            </div>

            <ul className="flex flex-col justify-center items-center gap-3">
              {roles?.map((el) => (
                <li
                  key={el.id}
                  onClick={() => handleSelectRole(el.id)}
                  className={`
                    px-5
                    py-1
                    w-full
                    text-center
                    uppercase
                    rounded-2xl
                    cursor-pointer
                    duration-300
                    ${
                      selectedRoleId === el.id
                        ? "bg-primary text-white"
                        : "bg-muted hover:bg-muted-foreground hover:text-muted"
                    }
                  `}>
                  {el.name}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Permissions */}
        <div className="col-span-10 border rounded-2xl h-[80vh] overflow-y-auto">
          <div className="p-2">
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className="text-[18px] font-bold">Resources</p>

                {role ? (
                  <p className="text-sm text-muted-foreground">
                    Selected Role:{" "}
                    <span className="font-semibold text-primary uppercase">
                      {role.name}
                    </span>
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">Select Role</p>
                )}
              </div>

              <Button
                onClick={handleSubmit}
                disabled={!selectedRoleId}
                className="px-10 uppercase text-white cursor-pointer">
                Submit
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {Object.entries(groupedPermissions ?? {}).map(
                ([resource, resourcePermissions]) => (
                  <div
                    key={resource}
                    className="border border-green-400 rounded-xl p-3 bg-background">
                    <h3 className="font-semibold text-[16px] text-primary mb-3">
                      {resource}
                    </h3>

                    <div className="grid grid-cols-2 gap-2">
                      {resourcePermissions?.map((permission) => {
                        const isChecked = selectedPermissions.includes(
                          permission.id
                        );

                        return (
                          <div
                            key={permission.id}
                            className="px-3 py-2 bg-muted rounded-lg flex items-center gap-2 hover:bg-accent duration-300">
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
                        );
                      })}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Setting;
