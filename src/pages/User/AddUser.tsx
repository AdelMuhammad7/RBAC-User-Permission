import { useEffect, useState } from "react";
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

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getAllRoles } from "@/slices/rolesSlice";
import { createUser } from "@/slices/userSlice";
import { toast } from "@/components/ui/toast";

interface AddUserForm {
  username: string;
  email: string;
  password: string;
  roleId: string;
}

function AddUser() {
  const dispatch = useAppDispatch();

  const [open, setOpen] = useState(false);

  const { roles, loading: rolesLoading } = useAppSelector(
    (state) => state.role
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AddUserForm>({
    defaultValues: {
      username: "",
      email: "",
      password: "",
      roleId: "",
    },
  });

  useEffect(() => {
    dispatch(getAllRoles());
  }, [dispatch]);

  const onSubmit = async (data: AddUserForm) => {
    try {
      await dispatch(
        createUser({
          username: data.username,
          email: data.email,
          password: data.password,
          roleId: data.roleId,
        })
      ).unwrap();

      toast.add({
        title: "User created successfully",
        description: `${data.username} has been created successfully`,
        type: "success",
      });

      reset();
      setOpen(false);
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : error instanceof Error
          ? error.message
          : "Failed to create user";

      toast.add({
        title: "Create user failed",
        description: message,
        type: "error",
      });

      console.error("Create user error:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button className="bg-primary text-foreground hover:bg-primary-foreground duration-300 transition-all px-3 py-1 rounded cursor-pointer text-[14px]">
          Add New User
        </Button>
      </DialogTrigger>

      <DialogContent className="bg-secondary text-foreground border border-muted">
        <DialogHeader>
          <DialogTitle>Add a new User</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* USERNAME */}
          <div className="space-y-2">
            <Label htmlFor="username">User name</Label>

            <Input
              id="username"
              type="text"
              placeholder="Enter username"
              className="bg-accent border-muted text-foreground"
              {...register("username", {
                required: "Username is required",
                minLength: {
                  value: 2,
                  message: "Username must be at least 2 characters",
                },
              })}
            />

            {errors.username && (
              <p className="text-sm text-red-500">{errors.username.message}</p>
            )}
          </div>

          {/* EMAIL */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>

            <Input
              id="email"
              type="email"
              placeholder="Enter email"
              className="bg-accent border-muted text-foreground"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Please enter a valid email",
                },
              })}
            />

            {errors.email && (
              <p className="text-sm text-red-500">{errors.email.message}</p>
            )}
          </div>

          {/* PASSWORD */}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>

            <Input
              id="password"
              type="password"
              placeholder="Enter password"
              className="bg-accent border-muted text-foreground"
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              })}
            />

            {errors.password && (
              <p className="text-sm text-red-500">{errors.password.message}</p>
            )}
          </div>

          {/* ROLE */}
          <div className="space-y-2">
            <Label>Role</Label>

            <Select
              onValueChange={(value: string) => {
                setValue("roleId", value, {
                  shouldValidate: true,
                });
              }}>
              <SelectTrigger className="w-full bg-accent border-muted text-foreground">
                <SelectValue
                  placeholder={
                    rolesLoading ? "Loading roles..." : "Select a role"
                  }
                />
              </SelectTrigger>

              <SelectContent className="bg-secondary text-foreground border-muted">
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <input
              type="hidden"
              {...register("roleId", {
                required: "Role is required",
              })}
            />

            {errors.roleId && (
              <p className="text-sm text-red-500">{errors.roleId.message}</p>
            )}
          </div>

          {/* ACTIONS */}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              className="bg-accent text-foreground hover:bg-muted"
              disabled={isSubmitting}
              onClick={() => {
                reset();
                setOpen(false);
              }}>
              Cancel
            </Button>

            <Button
              type="submit"
              className="bg-primary text-foreground hover:bg-primary-foreground"
              disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create User"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default AddUser;
