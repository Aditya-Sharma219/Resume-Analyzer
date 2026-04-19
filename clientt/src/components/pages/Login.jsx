import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaLock, FaRocket } from "react-icons/fa";
import API from "../api/axios";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await API.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/");
    } catch (err) {
      setError(err.friendlyMessage || err.response?.data?.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(37,99,235,0.18),transparent_34rem)]" />

      <div className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950/90 p-8 shadow-2xl shadow-black">
        <div className="mb-6 flex items-center justify-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-950/40">
            <FaRocket />
          </div>
        </div>

        <h1 className="text-center text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-center text-sm text-zinc-500">Login to continue improving your resume.</p>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <input
            type="email"
            value={email}
            placeholder="Email"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <input
            type="password"
            value={password}
            placeholder="Password"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 p-3 font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-zinc-700"
          >
            <FaLock /> {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">
          Do not have an account?{" "}
          <Link to="/signup" className="font-semibold text-blue-300 hover:text-blue-200">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
