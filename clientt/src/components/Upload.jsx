import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api/axios";
import { FaUpload } from "react-icons/fa";

export default function Upload({ setResult }) {
    const [file, setFile] = useState(null);
    const [jd, setJd] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async () => {
        if (!file) {
            alert("Please upload a resume");
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            formData.append("resume", file);
            formData.append("jobDescription", jd);

            const res = await API.post("/resume/analyze", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            // store data for AI chat
            localStorage.setItem("analysis", JSON.stringify(res.data));

            setResult(res.data);

            // 🔥 optional redirect to AI
            // navigate("/ai");

        } catch (err) {
            console.log(err.response?.data || err.message);
            alert(err.response?.data?.message || "Error analyzing resume");
        }

        setLoading(false);
    };

    return (
        <div className="bg-zinc-900 p-6 rounded-2xl shadow-lg border border-zinc-800">

            {/* 🔥 Title */}
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FaUpload /> Upload Resume
            </h2>

            {/* 🔥 File Upload */}
            <div className="mb-5">
                <label className="block text-sm text-zinc-400 mb-2">
                    Resume (PDF)
                </label>

                <div className="border-2 border-dashed border-zinc-700 rounded-xl p-6 text-center hover:border-blue-500 transition cursor-pointer">
                    <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => setFile(e.target.files[0])}
                        className="hidden"
                        id="fileUpload"
                    />

                    <label htmlFor="fileUpload" className="cursor-pointer">
                        <p className="text-zinc-400">
                            {file ? file.name : "Click to upload or drag & drop"}
                        </p>
                    </label>
                </div>
            </div>

            {/* 🔥 Job Description */}
            <div className="mb-5">
                <label className="block text-sm text-zinc-400 mb-2">
                    Job Description (optional)
                </label>

                <textarea
                    rows={4}
                    placeholder="Paste job description here..."
                    onChange={(e) => setJd(e.target.value)}
                    className="w-full p-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:outline-none focus:border-blue-500 resize-none"
                />
            </div>

            {/* 🔥 Button */}
            <button
                onClick={handleSubmit}
                disabled={loading}
                className={`w-full py-3 rounded-xl font-semibold transition ${loading
                    ? "bg-zinc-700 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                    }`}
            >
                {loading ? "Analyzing..." : "Analyze Resume 🚀"}
            </button>
        </div>
    );
}