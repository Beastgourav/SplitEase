import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet, ArrowRight, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Login = () => {
    const { login, loading } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const result = await login(email, password);

        if (result.success) {
            navigate("/", { replace: true });
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">

            <div className="w-full max-w-md">

                {/* Brand */}
                <div className="flex items-center justify-center gap-3 mb-8">
                    <div className="bg-blue-600 p-3 rounded-xl">
                        <Wallet className="text-white" size={26} />
                    </div>

                    <h1 className="text-3xl font-bold text-white">
                        SplitEase
                    </h1>
                </div>

                {/* Login Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">

                    <h2 className="text-2xl font-bold text-white">
                        Welcome back.
                    </h2>

                    <p className="text-slate-400 mt-2 mb-8">
                        Split expenses. Stay friends.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label className="block text-sm text-slate-300 mb-2">
                                Email address
                            </label>

                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                required
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-slate-300 mb-2">
                                Password
                            </label>

                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
                            />
                        </div>

                        {error && (
                            <p className="text-red-400 text-sm">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <LoaderCircle className="animate-spin" size={18} />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>

                    </form>

                    <div className="mt-6 border-t border-slate-800 pt-5">
                        <p className="text-xs text-slate-400 text-center mb-3">
                            Demo accounts
                        </p>

                        <div className="text-xs text-slate-400 space-y-2">
                            <p>amit@example.com</p>
                            <p>riya@example.com</p>
                            <p>mohit@example.com</p>
                        </div>
                    </div>

                </div>

                <p className="text-center text-slate-500 text-sm mt-6">
                    Manage shared expenses, effortlessly.
                </p>

            </div>
        </div>
    );
};

export default Login;