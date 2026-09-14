import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import { AxiosError } from "axios";

import axiosInstance from "@/config/api/axios";

/* =========================
   TYPES
========================= */

export interface Permission {
  id: string;
  key: string;
  name: string;
  resource: string;
  action: string;
}

export interface Role {
  id: string;
  name: string;
  isProtected: boolean;
}

export interface UserPermissionOverride {
  id: string;

  allowed: boolean;

  permission: Permission;
}

export interface User {
  id: string;

  username: string;

  email: string;

  role: Role;

  /*
    Permissions اللي اليوزر واخدها
    من الـ Role
  */
  rolePermissions: Permission[];

  /*
    Permissions الخاصة باليوزر نفسه
  */
  permissionOverrides: UserPermissionOverride[];

  createdAt: string;

  updatedAt: string;
}

interface UserState {
  users: User[];

  user: User | null;

  loading: boolean;

  error: string | null;
}

const initialState: UserState = {
  users: [],

  user: null,

  loading: false,

  error: null,
};

/* =========================
   CREATE USER DATA
========================= */

export interface CreateUserData {
  username: string;

  email: string;

  password: string;

  roleId: string;
}

/* =========================
   UPDATE USER DATA
========================= */

export interface UpdateUserData {
  username?: string;

  email?: string;

  password?: string;

  roleId?: string;
}

/* =========================
   UPDATE PERMISSION
========================= */

export interface UpdateUserPermissionItem {
  permissionId: string;

  allowed: boolean;
}

interface ErrorResponse {
  message?: string;
}

/* =========================
   GET ALL USERS
========================= */

export const getAllUsers = createAsyncThunk<
  User[],
  void,
  {
    rejectValue: string;
  }
>("users/getAll", async (_, thunkAPI) => {
  try {
    const res = await axiosInstance.get("/user");

    return res.data.data;
  } catch (error) {
    const err = error as AxiosError<ErrorResponse>;

    return thunkAPI.rejectWithValue(
      err.response?.data?.message || "Failed to get users"
    );
  }
});

/* =========================
   GET ONE USER
========================= */

export const getUserById = createAsyncThunk<
  User,
  string,
  {
    rejectValue: string;
  }
>("users/getOne", async (id, thunkAPI) => {
  try {
    const res = await axiosInstance.get(`/user/${id}`);

    return res.data.data;
  } catch (error) {
    const err = error as AxiosError<ErrorResponse>;

    return thunkAPI.rejectWithValue(
      err.response?.data?.message || "Failed to get user"
    );
  }
});

/* =========================
   CREATE USER
========================= */

export const createUser = createAsyncThunk<
  User,
  CreateUserData,
  {
    rejectValue: string;
  }
>("users/create", async (data, thunkAPI) => {
  try {
    const res = await axiosInstance.post("/user", {
      username: data.username,

      email: data.email,

      password: data.password,

      roleId: data.roleId,
    });

    return res.data.data;
  } catch (error) {
    const err = error as AxiosError<ErrorResponse>;

    return thunkAPI.rejectWithValue(
      err.response?.data?.message || "Failed to create user"
    );
  }
});

/* =========================
   UPDATE USER
========================= */

export const updateUser = createAsyncThunk<
  User,
  {
    id: string;

    data: UpdateUserData;
  },
  {
    rejectValue: string;
  }
>("users/update", async ({ id, data }, thunkAPI) => {
  try {
    const res = await axiosInstance.patch(`/user/${id}`, data);

    return res.data.data;
  } catch (error) {
    const err = error as AxiosError<ErrorResponse>;

    return thunkAPI.rejectWithValue(
      err.response?.data?.message || "Failed to update user"
    );
  }
});

/* =========================
   DELETE USER
========================= */

export const deleteUser = createAsyncThunk<
  string,
  string,
  {
    rejectValue: string;
  }
>("users/delete", async (id, thunkAPI) => {
  try {
    await axiosInstance.delete(`/user/${id}`);

    return id;
  } catch (error) {
    const err = error as AxiosError<ErrorResponse>;

    return thunkAPI.rejectWithValue(
      err.response?.data?.message || "Failed to delete user"
    );
  }
});

/* =========================
   UPDATE USER PERMISSIONS
========================= */

export const updateUserPermissions = createAsyncThunk<
  UserPermissionOverride[],
  {
    userId: string;

    permissions: UpdateUserPermissionItem[];
  },
  {
    rejectValue: string;
  }
>(
  "users/updateUserPermissions",

  async ({ userId, permissions }, thunkAPI) => {
    try {
      const response = await axiosInstance.patch(
        `/user/${userId}/permissions`,
        {
          permissions,
        }
      );

      return response.data.data;
    } catch (error) {
      const err = error as AxiosError<ErrorResponse>;

      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to update user permissions"
      );
    }
  }
);

/* =========================
   SLICE
========================= */

const userSlice = createSlice({
  name: "users",

  initialState,

  reducers: {
    clearUser: (state) => {
      state.user = null;
    },

    clearUserError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      /* =====================
         GET ALL USERS
      ===================== */

      .addCase(getAllUsers.pending, (state) => {
        state.loading = true;

        state.error = null;
      })

      .addCase(
        getAllUsers.fulfilled,
        (state, action: PayloadAction<User[]>) => {
          state.loading = false;

          state.users = action.payload;
        }
      )

      .addCase(getAllUsers.rejected, (state, action) => {
        state.loading = false;

        state.error = action.payload ?? "Failed to get users";
      })

      /* =====================
         GET ONE USER
      ===================== */

      .addCase(getUserById.pending, (state) => {
        state.loading = true;

        state.error = null;
      })

      .addCase(getUserById.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;

        state.user = action.payload;
      })

      .addCase(getUserById.rejected, (state, action) => {
        state.loading = false;

        state.error = action.payload ?? "Failed to get user";
      })

      /* =====================
         CREATE USER
      ===================== */

      .addCase(createUser.pending, (state) => {
        state.loading = true;

        state.error = null;
      })

      .addCase(createUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;

        state.users.push(action.payload);
      })

      .addCase(createUser.rejected, (state, action) => {
        state.loading = false;

        state.error = action.payload ?? "Failed to create user";
      })

      /* =====================
         UPDATE USER
      ===================== */

      .addCase(updateUser.pending, (state) => {
        state.loading = true;

        state.error = null;
      })

      .addCase(updateUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;

        const index = state.users.findIndex(
          (user) => user.id === action.payload.id
        );

        if (index !== -1) {
          state.users[index] = action.payload;
        }

        if (state.user?.id === action.payload.id) {
          state.user = action.payload;
        }
      })

      .addCase(updateUser.rejected, (state, action) => {
        state.loading = false;

        state.error = action.payload ?? "Failed to update user";
      })

      /* =====================
         DELETE USER
      ===================== */

      .addCase(deleteUser.pending, (state) => {
        state.loading = true;

        state.error = null;
      })

      .addCase(deleteUser.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;

        state.users = state.users.filter((user) => user.id !== action.payload);

        if (state.user?.id === action.payload) {
          state.user = null;
        }
      })

      .addCase(deleteUser.rejected, (state, action) => {
        state.loading = false;

        state.error = action.payload ?? "Failed to delete user";
      })

      /* =====================
         UPDATE PERMISSIONS
      ===================== */

      .addCase(updateUserPermissions.pending, (state) => {
        state.loading = true;

        state.error = null;
      })

      .addCase(
        updateUserPermissions.fulfilled,
        (state, action: PayloadAction<UserPermissionOverride[]>) => {
          state.loading = false;

          /*
            تحديث overrides في Redux مباشرة
          */
          if (state.user) {
            state.user.permissionOverrides = action.payload;
          }
        }
      )

      .addCase(updateUserPermissions.rejected, (state, action) => {
        state.loading = false;

        state.error = action.payload ?? "Failed to update user permissions";
      });
  },
});

export const { clearUser, clearUserError } = userSlice.actions;

export default userSlice.reducer;
