import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "./hooks/hooks";
import AppRouter from "./routes/AppRouter";
import { bootstrapAuth } from "./slices/authSlice";

function App() {
  const dispatch = useAppDispatch();
  const bootstrapping = useAppSelector((state) => state.auth.bootstrapping);

  useEffect(() => {
    dispatch(bootstrapAuth());
  }, [dispatch]);

  if (bootstrapping) {
    return <div>جاري التحميل...</div>; // أو splash screen
  }
  return (
    <div>
      <AppRouter />
    </div>
  );
}

export default App;
