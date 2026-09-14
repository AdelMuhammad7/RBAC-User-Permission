import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios, { AxiosError } from "axios";
import { API_BASE_URL } from "../../apiConfig";
import type {
  ErrorResponse,
  GetMe,
  LoginResponse,
  RefreshResponse,
  UserData,
} from "@/types/authTypes";
import { toast } from "@/components/ui/toast";
import axiosInstance from "@/config/api/axios";

interface AuthState {
  user: UserData | null;
  userMe: GetMe | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  bootstrapping: boolean; // بنستخدمها عشان نعرف إحنا لسه بنتأكد من الجلسة عند فتح التطبيق ولا لأ
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  userMe: null,
  accessToken: null,
  isAuthenticated: false,
  loading: false,
  bootstrapping: true,
  error: null,
};

// تسجيل الدخول
export const mainLogin = createAsyncThunk<
  LoginResponse,
  { email: string; password: string },
  { rejectValue: string }
>("auth/login", async (value, thunkAPI) => {
  try {
    const res = await axios.post<LoginResponse>(
      `${API_BASE_URL}/auth/login`,
      value,
      { withCredentials: true } // ضروري عشان الكوكي (refresh token) تتحفظ من الاستجابة
    );

    toast.add({
      title: "success",
      description: res.data.message,
    });

    return res.data;
  } catch (err) {
    const error = err as AxiosError<ErrorResponse>;
    toast.add({
      title: "error",
      description: error.response?.data?.message,
    });
    return thunkAPI.rejectWithValue(error.response?.data?.message ?? "حدث خطأ");
  }
});

// بتتنادى مرة واحدة عند فتح التطبيق عشان تجيب accessToken جديد
// بالاعتماد على الـ refresh token cookie (لو موجودة وصالحة)
export const bootstrapAuth = createAsyncThunk<RefreshResponse | null>(
  "auth/bootstrap",
  async () => {
    try {
      const res = await axios.post<RefreshResponse>(
        `${API_BASE_URL}/auth/refresh`,
        {},
        { withCredentials: true }
      );
      return res.data;
    } catch {
      // مفيش كوكي صالحة، يبقى المستخدم مش مسجل دخول، وده مش خطأ نعرضه
      return null;
    }
  }
);

// تسجيل الخروج
export const mainLogout = createAsyncThunk("auth/logout", async () => {
  try {
    await axios.post(
      `${API_BASE_URL}/auth/logout`,
      {},
      { withCredentials: true }
    );
  } catch {
    // حتى لو الـ request فشل، هنمسح الحالة محلياً في الـ reducer
  }
});

export const getMe = createAsyncThunk<GetMe, void, { rejectValue: string }>(
  "auth/getMe",
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get<{
        status: number;
        message: string;
        data: GetMe;
      }>(`${API_BASE_URL}/auth/getMe`);

      return res.data.data;
    } catch (err) {
      const error = err as AxiosError<ErrorResponse>;

      toast.add({
        title: "error",
        description: error.response?.data?.message,
      });

      return thunkAPI.rejectWithValue(
        error.response?.data?.message ?? "حدث خطأ"
      );
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
      state.isAuthenticated = true;
    },
    clearAuth: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // login
      .addCase(mainLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        mainLogin.fulfilled,
        (state, action: PayloadAction<LoginResponse>) => {
          state.loading = false;
          state.isAuthenticated = true;
          state.user = action.payload.data.user;
          state.accessToken = action.payload.data.accessToken;
        }
      )
      .addCase(mainLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? null;
      })
      // bootstrap (تحميل الصفحة لأول مرة)
      .addCase(bootstrapAuth.pending, (state) => {
        state.bootstrapping = true;
      })
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        state.bootstrapping = false;

        if (action.payload) {
          state.accessToken = action.payload.data.accessToken;
          state.user = action.payload.data.user;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.accessToken = null;
          state.isAuthenticated = false;
        }
      })
      // logout
      .addCase(mainLogout.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.error = null;
      })

      .addCase(getMe.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getMe.fulfilled, (state, action) => {
        state.loading = false;
        state.userMe = action.payload;
      })

      .addCase(getMe.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? null;
      });
  },
});

export const { setAccessToken, clearAuth } = authSlice.actions;
export default authSlice.reducer;
