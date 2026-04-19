import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import Login from "./components/pages/Login";
import Signup from "./components/pages/Signup";
import Dashboard from "./components/dashboard/Dashboard";
import PrivateRoute from "./components/PrivateRoute";
import AIChat from "./components/chat/AIChat";
import { applyTheme } from "./components/theme/useTheme";

function App() {
  useEffect(() => {
    applyTheme(localStorage.getItem("theme") || "dark");
  }, []);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/ai"
        element={
          <PrivateRoute>
            <AIChat />
          </PrivateRoute>
        }
      />
    </Routes>
  );
}

export default App;
