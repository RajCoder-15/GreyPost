import { API_URL } from "../api";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquareText, LoaderCircle, AlertCircle } from "lucide-react";

function Register() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [age, setAge] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    name,
                    username,
                    email,
                    age,
                    password
                })
            });

            if (response.ok) {
                navigate("/");
            } else {
                const message = await response.text();
                setError(message || "Unable to create your account. Please try again.");
            }
        } catch {
            setError("Unable to connect to the server. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#faf7f1] px-4 py-10 text-[#352b23]">
            <div className="w-full max-w-md">
                <div className="mb-7 text-center">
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
                    <div className="mb-6">
                        <h2 className="text-2xl font-semibold tracking-tight">
                            Create your account
                        </h2>
                        <p className="mt-2 text-sm text-[#796b5d]">
                            Get started with GreyPost.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label htmlFor="register-name" className="text-sm font-medium text-[#66584b]">
                                Full name
                            </label>
                            <input
                                id="register-name"
                                type="text"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                autoComplete="name"
                                required
                                className="w-full rounded-xl border border-[#e4d9cb] bg-[#fffdf9] px-4 py-3 text-sm text-[#352b23] outline-none transition placeholder:text-[#a99a8b] focus:border-[#a45b37] focus:ring-2 focus:ring-[#a45b37]/15"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="register-username" className="text-sm font-medium text-[#66584b]">
                                Username
                            </label>
                            <input
                                id="register-username"
                                type="text"
                                placeholder="Choose a username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                autoComplete="username"
                                required
                                className="w-full rounded-xl border border-[#e4d9cb] bg-[#fffdf9] px-4 py-3 text-sm text-[#352b23] outline-none transition placeholder:text-[#a99a8b] focus:border-[#a45b37] focus:ring-2 focus:ring-[#a45b37]/15"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="register-email" className="text-sm font-medium text-[#66584b]">
                                Email address
                            </label>
                            <input
                                id="register-email"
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
                            <label htmlFor="register-age" className="text-sm font-medium text-[#66584b]">
                                Age
                            </label>
                            <input
                                id="register-age"
                                type="number"
                                placeholder="Enter your age"
                                value={age}
                                onChange={(e) => setAge(e.target.value)}
                                min="1"
                                required
                                className="w-full rounded-xl border border-[#e4d9cb] bg-[#fffdf9] px-4 py-3 text-sm text-[#352b23] outline-none transition placeholder:text-[#a99a8b] focus:border-[#a45b37] focus:ring-2 focus:ring-[#a45b37]/15"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="register-password" className="text-sm font-medium text-[#66584b]">
                                Password
                            </label>
                            <input
                                id="register-password"
                                type="password"
                                placeholder="Create a password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="new-password"
                                required
                                className="w-full rounded-xl border border-[#e4d9cb] bg-[#fffdf9] px-4 py-3 text-sm text-[#352b23] outline-none transition placeholder:text-[#a99a8b] focus:border-[#a45b37] focus:ring-2 focus:ring-[#a45b37]/15"
                            />
                        </div>

                        {error && (
                            <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-3 text-sm text-red-300">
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
                            {loading ? "Creating account..." : "Create account"}
                        </button>
                    </form>

                    <div className="my-6 border-t border-[#e8ded2]" />

                    <p className="text-center text-sm text-[#796b5d]">
                        Already have an account?{" "}
                        <button
                            type="button"
                            onClick={() => navigate("/login")}
                            className="font-semibold text-[#a45b37] transition hover:text-[#a45b37]"
                        >
                            Log in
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

export default Register;
