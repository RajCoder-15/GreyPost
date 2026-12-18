import { API_URL } from "../api";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    MessageSquareText,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    email,
                    password
                })
            });

            if (response.ok) {
                navigate("/");
            } else {
                const message = await response.text();
                setError(message || "Unable to log in. Please try again.");
            }
        } catch {
            setError("Unable to connect to the server. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    function handleGoogleLogin() {
        window.location.href = `${API_URL}/auth/google`;
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#faf7f1] px-4 py-10 text-[#352b23]">
            <div className="w-full max-w-md">

                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#c58a68]/20 bg-[#a45b37]/10 text-[#a45b37]">
                        <MessageSquareText size={27} strokeWidth={1.8} />
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight">
                        Grey<span className="text-[#a45b37]">Post</span>
                    </h1>

                    <p className="mt-2 text-sm text-[#796b5d]">
                        Your space, your voice.
                    </p>
                </div>

                <section className="rounded-2xl border border-[#e8ded2] bg-white p-6 shadow-2xl shadow-black/30 sm:p-8">

                    <div className="mb-7">
                        <h2 className="text-2xl font-semibold tracking-tight">
                            Welcome back
                        </h2>

                        <p className="mt-2 text-sm text-[#796b5d]">
                            Log in to your GreyPost account.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div className="space-y-2">
                            <label htmlFor="login-email" className="text-sm font-medium text-[#66584b]">
                                Email address
                            </label>

                            <input
                                id="login-email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                required
                                className="w-full rounded-xl border border-[#e4d9cb] bg-[#fffdf9] px-4 py-3 text-sm text-[#352b23] outline-none transition placeholder:text-[#a99a8b] focus:border-[#a45b37] focus:ring-2 focus:ring-[#a45b37]/15"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="login-password" className="text-sm font-medium text-[#66584b]">
                                Password
                            </label>

                            <input
                                id="login-password"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                required
                                className="w-full rounded-xl border border-[#e4d9cb] bg-[#fffdf9] px-4 py-3 text-sm text-[#352b23] outline-none transition placeholder:text-[#a99a8b] focus:border-[#a45b37] focus:ring-2 focus:ring-[#a45b37]/15"
                            />
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => navigate("/forgot-password")}
                                className="text-sm font-semibold text-[#75418C] transition hover:text-[#492747] hover:underline"
                            >
                                Forgot password?
                            </button>
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-3 text-sm text-red-600"
                            >
                                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#87472b] py-3 text-sm font-semibold text-white transition hover:bg-[#a45b37] focus:outline-none focus:ring-2 focus:ring-[#c58a68]/50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading && <LoaderCircle size={18} className="animate-spin" />}
                            {loading ? "Logging in..." : "Log in"}
                        </button>

                    </form>

                    <div className="my-6 flex items-center gap-3">
                        <div className="h-px flex-1 bg-[#e8ded2]" />
                        <span className="text-xs font-medium text-[#a99a8b]">
                            OR CONTINUE WITH
                        </span>
                        <div className="h-px flex-1 bg-[#e8ded2]" />
                    </div>

                    <button
                        type="button"
                        onClick={handleGoogleLogin}
                        className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#e4d9cb] bg-white py-3 text-sm font-semibold text-[#352b23] transition hover:bg-[#faf7f1] hover:border-[#c58a68]"
                    >
                        <img
                            src="https://www.svgrepo.com/show/475656/google-color.svg"
                            alt="Google"
                            className="h-5 w-5"
                        />

                        Continue with Google
                    </button>

                    <div className="my-6 border-t border-[#e8ded2]" />

                    <p className="text-center text-sm text-[#796b5d]">
                        Don't have an account?{" "}
                        <button
                            type="button"
                            onClick={() => navigate("/register")}
                            className="font-semibold text-[#a45b37] transition hover:text-[#87472b]"
                        >
                            Create one
                        </button>
                    </p>

                </section>

                <p className="mt-6 text-center text-xs text-[#a99a8b]">
                    GREYPOST · YOUR SPACE, YOUR VOICE
                </p>

            </div>
        </main>
    );
}

export default Login;