import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useAppDispatch } from "@/hooks/hooks";
import { createRole, getAllRoles } from "@/slices/rolesSlice";
import { toast } from "@/components/ui/toast";

interface CreateRoleForm {
  name: string;
}

function CreateNewRole() {
  const dispatch = useAppDispatch();

  const [open, setOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateRoleForm>({
    defaultValues: {
      name: "",
    },
  });

  const onSubmit = async (data: CreateRoleForm) => {
    try {
      await dispatch(
        createRole({
          name: data.name,
          isProtected: false,
        })
      ).unwrap();

      toast.add({
        title: "Create role",
        description: "role created successfully",
      });

      await dispatch(getAllRoles()).unwrap();

      reset();
      setOpen(false);
    } catch (error) {
      const message =
        typeof error === "string" ? error : "Failed to create role";

      toast.add({
        title: "Create role error",
        description: message,
      });
      console.error("Create role error:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button className="bg-primary text-foreground hover:bg-primary-foreground duration-300 transition-all px-3 py-1 rounded cursor-pointer text-[14px]">
          Create Role
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a new Role</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Role name</Label>

            <Input
              id="name"
              type="text"
              placeholder="Enter role name"
              {...register("name", {
                required: "Role name is required",
                minLength: {
                  value: 2,
                  message: "Role name must be at least 2 characters",
                },
              })}
            />

            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              className={"bg-accent text-foreground"}
              onClick={() => {
                reset();
                setOpen(false);
              }}>
              Cancel
            </Button>

            <Button
              type="submit"
              className={"text-foreground"}
              disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Role"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CreateNewRole;
