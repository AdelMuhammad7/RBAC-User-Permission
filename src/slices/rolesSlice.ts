import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { AxiosError } from "axios";
import { API_BASE_URL } from "../../apiConfig";
import type { ResponseRoles, Roles } from "@/types/rolesTypes";
import axiosInstance from "@/config/api/axios";

interface RoleState {
  roles: Roles[];
  role: Roles | null;

  loading: boolean;
  error: string | null;
}

const initialState: RoleState = {
  roles: [],
  role: null,
  loading: false,
  error: null,
};

interface CreateRoleData {
  name: string;
  isProtected?: boolean;
}

interface ErrorResponse {
  message?: string;
}

/* =========================
   GET ALL ROLES
========================= */

export const getAllRoles = createAsyncThunk<
  Roles[],
  void,
  { rejectValue: string }
>("roles/getAll", async (_, thunkAPI) => {
  try {
    const res = await axiosInstance.get("/role");

    return res.data.data;
  } catch (error) {
    const err = error as AxiosError<ErrorResponse>;

    return thunkAPI.rejectWithValue(
      err.response?.data?.message || "Failed to get roles"
    );
  }
});

/* =========================
   GET ONE ROLE
========================= */

export const getRoleById = createAsyncThunk<
  ResponseRoles,
  string,
  { rejectValue: string }
>("roles/getOne", async (id, thunkAPI) => {
  try {
    const res = await axiosInstance.get(`${API_BASE_URL}/role/${id}`);

    return res.data;
  } catch (error) {
    const err = error as AxiosError<ErrorResponse>;

    return thunkAPI.rejectWithValue(
      err.response?.data?.message || "Failed to get role"
    );
  }
});

/* =========================
   CREATE ROLE
========================= */

export const createRole = createAsyncThunk<
  Roles,
  CreateRoleData,
  { rejectValue: string }
>("roles/create", async (data, thunkAPI) => {
  try {
    const res = await axiosInstance.post(`${API_BASE_URL}/role`, {
      name: data.name,
      isProtected: data.isProtected ?? false,
    });

    return res.data;
  } catch (error) {
    const err = error as AxiosError<ErrorResponse>;

    return thunkAPI.rejectWithValue(
      err.response?.data?.message || "Failed to create role"
    );
  }
});

/* =========================
   DELETE ROLE
========================= */

export const deleteRole = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("roles/delete", async (id, thunkAPI) => {
  try {
    await axiosInstance.delete(`${API_BASE_URL}/role/${id}`);

    return id;
  } catch (error) {
    const err = error as AxiosError<ErrorResponse>;

    return thunkAPI.rejectWithValue(
      err.response?.data?.message || "Failed to delete role"
    );
  }
});

/* =========================
   SLICE
========================= */

const roleSlice = createSlice({
  name: "roles",

  initialState,

  reducers: {
    clearRole: (state) => {
      state.role = null;
    },

    clearRoleError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      /* =====================
         GET ALL
      ===================== */

      .addCase(getAllRoles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(
        getAllRoles.fulfilled,
        (state, action: PayloadAction<Roles[]>) => {
          state.loading = false;
          state.roles = action.payload;
        }
      )

      .addCase(getAllRoles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to get roles";
      })

      /* =====================
         GET ONE
      ===================== */

      .addCase(getRoleById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // في rolesSlice.ts

      .addCase(getRoleById.fulfilled, (state, action) => {
        state.role = action.payload.data; // مش action.payload
        state.loading = false;
      })

      .addCase(getRoleById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to get role";
      })

      /* =====================
         CREATE
      ===================== */

      .addCase(createRole.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(createRole.fulfilled, (state, action: PayloadAction<Roles>) => {
        state.loading = false;

        state.roles.push(action.payload);
      })

      .addCase(createRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to create role";
      })

      /* =====================
         DELETE
      ===================== */

      .addCase(deleteRole.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(deleteRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to delete role";
      });
  },
});

export const { clearRole, clearRoleError } = roleSlice.actions;

export default roleSlice.reducer;
