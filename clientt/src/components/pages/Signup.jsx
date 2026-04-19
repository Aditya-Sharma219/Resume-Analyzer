import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUserPlus } from "react-icons/fa";
import API from "../api/axios";

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await API.post("/auth/signup", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/");
    } catch (err) {
      setError(err.friendlyMessage || err.response?.data?.message || "Signup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(147,51,234,0.16),transparent_34rem)]" />

      <div className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950/90 p-8 shadow-2xl shadow-black">
        <div className="mb-6 flex items-center justify-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-purple-600 text-white shadow-lg shadow-purple-950/40">
            <FaUserPlus />
          </div>
        </div>

        <h1 className="text-center text-3xl font-bold">Create account</h1>
        <p className="mt-2 text-center text-sm text-zinc-500">Save reports, track scores, and coach your resume.</p>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="text"
            value={form.name}
            placeholder="Full name"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500"
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />

          <input
            type="email"
            value={form.email}
            placeholder="Email"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500"
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            required
          />

          <input
            type="password"
            value={form.password}
            placeholder="Password"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-500"
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
          />

          <button
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 p-3 font-semibold text-white shadow-lg shadow-purple-950/30 transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:bg-zinc-700"
          >
            <FaUserPlus /> {loading ? "Creating..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-purple-300 hover:text-purple-200">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
