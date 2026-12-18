import { API_URL } from "../api";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Mail,
    ShieldCheck,
    LockKeyhole,
    LoaderCircle,
    AlertCircle,
    CheckCircle2
} from "lucide-react";

function ForgotPassword() {
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [resetToken, setResetToken] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const inputClass =
        "w-full rounded-xl border border-[#e4d9cb] bg-[#fffdf9] px-4 py-3 text-sm text-[#352b23] outline-none transition placeholder:text-[#a99a8b] focus:border-[#75418C] focus:ring-2 focus:ring-[#75418C]/15";

    async function sendOtp(e) {
        e.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/forgot-password/send-otp`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email }),
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to send OTP.");
            }

            setMessage(data.message);
            setStep(2);
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    async function verifyOtp(e) {
        e.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/forgot-password/verify-otp`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, otp }),
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "OTP verification failed.");
            }

            setResetToken(data.resetToken);
            setStep(3);
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    async function updatePassword(e) {
        e.preventDefault();
        setError("");
        setMessage("");

        if (password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/forgot-password/reset`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        email,
                        resetToken,
                        password
                    }),
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Password reset failed.");
            }

            setMessage(data.message);

            setTimeout(() => navigate("/login"), 1500);
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#FFF8F5] px-4 py-10 text-[#211A29]">
            <div className="w-full max-w-md">
                <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="mb-7 flex items-center gap-2 text-sm text-[#746878] transition hover:text-[#75418C]"
                >
                    <ArrowLeft size={17} />
                    Back to login
                </button>

                <div className="mb-7 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#8246A5]/20 bg-[#EAE0F4] text-[#593568]">
                        {step === 1 && <Mail size={25} />}
                        {step === 2 && <ShieldCheck size={25} />}
                        {step === 3 && <LockKeyhole size={25} />}
                    </div>

                    <h1 className="font-serif text-3xl font-bold">
                        GreyPost
                    </h1>

                    <p className="mt-2 text-sm text-[#746878]">
                        Secure your account
                    </p>
                </div>

                <section className="rounded-2xl border border-[#EADDE7] bg-white p-6 shadow-xl shadow-[#492747]/5 sm:p-8">
                    {step === 1 && (
                        <>
                            <h2 className="text-2xl font-semibold">
                                Forgot password?
                            </h2>

                            <p className="mt-2 mb-6 text-sm leading-6 text-[#746878]">
                                Enter your registered email address. We'll send
                                you a verification code.
                            </p>

                            <form onSubmit={sendOtp} className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        Email address
                                    </label>

                                    <input
                                        type="email"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        required
                                        autoComplete="email"
                                        className={inputClass}
                                    />
                                </div>

                                <button
                                    disabled={loading}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#492747] py-3 text-sm font-semibold text-white transition hover:bg-[#593568] disabled:opacity-60"
                                >
                                    {loading && <LoaderCircle size={18} className="animate-spin" />}
                                    {loading ? "Sending..." : "Send OTP"}
                                </button>
                            </form>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <h2 className="text-2xl font-semibold">
                                Verify your email
                            </h2>

                            <p className="mt-2 mb-6 text-sm leading-6 text-[#746878]">
                                Enter the six-digit OTP sent to your registered
                                email address.
                            </p>

                            <form onSubmit={verifyOtp} className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        Verification code
                                    </label>

                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={6}
                                        value={otp}
                                        onChange={e => setOtp(e.target.value.replace(/\D/g, ""))}
                                        placeholder="000000"
                                        required
                                        className={`${inputClass} text-center text-xl tracking-[0.5em]`}
                                    />
                                </div>

                                <button
                                    disabled={loading || otp.length !== 6}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#492747] py-3 text-sm font-semibold text-white transition hover:bg-[#593568] disabled:opacity-60"
                                >
                                    {loading && <LoaderCircle size={18} className="animate-spin" />}
                                    {loading ? "Verifying..." : "Verify OTP"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setStep(1);
                                        setOtp("");
                                        setError("");
                                        setMessage("");
                                    }}
                                    className="w-full text-sm font-medium text-[#75418C] hover:underline"
                                >
                                    Change email address
                                </button>
                            </form>
                        </>
                    )}

                    {step === 3 && (
                        <>
                            <h2 className="text-2xl font-semibold">
                                Create new password
                            </h2>

                            <p className="mt-2 mb-6 text-sm leading-6 text-[#746878]">
                                Choose a strong password with at least 8 characters.
                            </p>

                            <form onSubmit={updatePassword} className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        New password
                                    </label>

                                    <input
                                        type="password"
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        placeholder="Enter new password"
                                        autoComplete="new-password"
                                        required
                                        minLength={8}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        Confirm new password
                                    </label>

                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={e => setConfirmPassword(e.target.value)}
                                        placeholder="Confirm new password"
                                        autoComplete="new-password"
                                        required
                                        minLength={8}
                                        className={inputClass}
                                    />
                                </div>

                                <button
                                    disabled={loading}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#492747] py-3 text-sm font-semibold text-white transition hover:bg-[#593568] disabled:opacity-60"
                                >
                                    {loading && <LoaderCircle size={18} className="animate-spin" />}
                                    {loading ? "Updating..." : "Reset password"}
                                </button>
                            </form>
                        </>
                    )}

                    {error && (
                        <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                            <AlertCircle size={17} className="mt-0.5 shrink-0" />
                            {error}
                        </div>
                    )}

                    {message && (
                        <div role="status" className="mt-5 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                            <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                            {message}
                        </div>
                    )}
                </section>

                <p className="mt-6 text-center text-xs text-[#A99AAA]">
                    GREYPOST · YOUR SPACE, YOUR VOICE
                </p>
            </div>
        </main>
    );
}

export default ForgotPassword;
