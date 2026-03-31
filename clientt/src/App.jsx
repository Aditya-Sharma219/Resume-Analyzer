import { Routes, Route } from "react-router-dom";

import Login from "./components/pages/Login";
import Signup from "./components/pages/Signup";
import Dashboard from "./components/dashboard/Dashboard";
import PrivateRoute from "./components/PrivateRoute";
import AIChat from "./components/chat/AIChat";

function App() {
  return (
    <Routes>

      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Protected Dashboard */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />

      {/* AI Resume Coach */}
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