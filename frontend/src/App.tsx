import { useEffect } from "react";

import { useAuthStore } from "./modules/auth/store/authStore";
import AppRouter from "./router/AppRouter";

function App() {
  const checkSession = useAuthStore((state) => state.checkSession);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  return <AppRouter />;
}

export default App;
