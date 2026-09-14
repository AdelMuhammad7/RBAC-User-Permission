import { configureStore } from "@reduxjs/toolkit";

import authReducer from "@/slices/authSlice";
import roleReducer from "@/slices/rolesSlice";
import userReducer from "@/slices/userSlice";
import permissionReducer from "@/slices/permissionSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    role: roleReducer,
    user: userReducer,
    permission: permissionReducer,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;

export type AppStore = typeof store;
