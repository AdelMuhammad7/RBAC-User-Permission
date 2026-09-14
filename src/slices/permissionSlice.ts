import axiosInstance from "@/config/api/axios";
import type { Permission } from "@/types/permissionTypes";
import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { AxiosError } from "axios";

interface PermissionState {
  permissions: Permission[];
  permission: Permission | null;

  loading: boolean;
  error: string | null;
}

const initialState: PermissionState = {
  permissions: [],
  permission: null,
  loading: false,
  error: null,
};

interface ErrorResponse {
  message?: string;
}

/* =========================
   GET ALL PERMISSIONS
========================= */

export const getAllPermissions = createAsyncThunk<
  Permission[],
  void,
  { rejectValue: string }
>("permissions/getAll", async (_, thunkAPI) => {
  try {
    const res = await axiosInstance.get("/permission");

    return res.data.data;
  } catch (error) {
    const err = error as AxiosError<ErrorResponse>;

    return thunkAPI.rejectWithValue(
      err.response?.data?.message || "Failed to get permissions"
    );
  }
});

interface CreateRolePermissionPayload {
  roleId: string;
  permissionIds: string[];
}

interface CreateRolePermissionResponse {
  status: number;
  message: string;
  data: []; // عدّلها لو عندك type محدد لـ RolePermission
}
export const createRolePermission = createAsyncThunk<
  CreateRolePermissionResponse, // نوع الـ return value لو نجح (fulfilled)
  CreateRolePermissionPayload, // نوع الـ argument اللي هتبعته لما تعمل dispatch
  { rejectValue: string }
>( // نوع الخطأ لو فشل (rejected)
  "rolePermission/create", // اسم الـ action type
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(
        "/role-permission", // عدّل المسار حسب الـ endpoint بتاعك
        payload
      );
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to assign permissions"
      );
    }
  }
);

const permissionSlice = createSlice({
  name: "permission",
  initialState,

  reducers: {},

  extraReducers: (builder) => {
    builder

      /* =====================
             GET ALL
          ===================== */

      .addCase(getAllPermissions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(
        getAllPermissions.fulfilled,
        (state, action: PayloadAction<Permission[]>) => {
          state.loading = false;
          state.permissions = action.payload;
        }
      )

      .addCase(getAllPermissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to get roles";
      });
  },
});

export default permissionSlice.reducer;
