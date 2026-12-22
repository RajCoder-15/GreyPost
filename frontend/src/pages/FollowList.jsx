import { API_URL } from "../api";

import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    ArrowLeft,
    UserRound,
    Users,
    UserCheck,
    LoaderCircle,
    AlertCircle,
    RefreshCw,
    ChevronRight
} from "lucide-react";

function FollowList() {
    const location = useLocation();
    const navigate = useNavigate();

    const type = location.pathname.endsWith("/followers")
        ? "followers"
        : location.pathname.endsWith("/following")
        ? "following"
        : "";

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let active = true;

        async function fetchFollowList() {
            setLoading(true);
            setError("");

            try {
                const response = await fetch(
                    `${API_URL}/profile`,
                    { credentials: "include" }
                );

                if (response.status === 401 || response.status === 403) {
                    navigate("/login");
                    return;
                }

                if (!response.ok) {
                    throw new Error("Failed to load this list.");
                }

                const data = await response.json();

                if (!data.user) {
                    throw new Error("Profile not found.");
                }

                const list = type === "followers"
                    ? data.user.followers
                    : data.user.following;

                if (active) {
                    setUsers(Array.isArray(list) ? list : []);
                }
            } catch (err) {
                if (active) {
                    setError(err.message || "Something went wrong.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        if (type === "followers" || type === "following") {
            fetchFollowList();
        } else {
            setError("Invalid list type.");
            setLoading(false);
        }

        return () => {
            active = false;
        };
    }, [type, navigate, retryCount]);

    const isFollowers = type === "followers";
    const title = isFollowers ? "Followers" : "Following";
    const Icon = isFollowers ? Users : UserCheck;

    function getProfileImage(user) {
        if (!user.profilepic || user.profilepic === "default.webp") {
            return null;
        }

        return user.profilepic.startsWith("http")
            ? user.profilepic
            : `${API_URL}/${user.profilepic.replace(/^\/+/, "")}`;
    }

    return (
        <main className="min-h-screen overflow-x-hidden px-4 py-8 text-[#352b23] sm:py-12" style={{ backgroundColor: "var(--gp-bg, #F8EDEA)" }}>
            <section className="mx-auto w-full max-w-2xl">
                <button
                    type="button"
                    onClick={() => navigate("/profile")}
                    className="mb-7 inline-flex items-center gap-2 rounded-lg text-sm text-[#796b5d] transition hover:text-[#352b23]"
                >
                    <ArrowLeft size={18} />
                    Back to Profile
                </button>

                <div className="mb-7 rounded-2xl border border-[#e8ded2] bg-white p-5 sm:p-7">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#c58a68]/20 bg-[#a45b37]/10 text-[#a45b37]">
                            <Icon size={24} strokeWidth={1.8} />
                        </div>

                        <div className="min-w-0 flex-1">
                            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                {title}
                            </h1>
                            <p className="mt-1 text-sm text-[#796b5d]">
                                {isFollowers
                                    ? "People who follow your profile"
                                    : "People you're connected with"}
                            </p>
                        </div>

                        {!loading && !error && (
                            <div className="shrink-0 rounded-xl border border-[#c58a68]/20 bg-[#a45b37]/10 px-3 py-2">
                                <span className="text-sm font-semibold tabular-nums text-[#a45b37]">
                                    {users.length}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#66584b]">
                        {isFollowers ? "Your followers" : "Following"}
                    </h2>
                    {!loading && !error && users.length > 0 && (
                        <span className="text-xs text-[#998777]">
                            {users.length} {users.length === 1 ? "person" : "people"}
                        </span>
                    )}
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#e8ded2] bg-white px-6 py-16">
                        <LoaderCircle size={28} className="animate-spin text-[#a45b37]" />
                        <p className="mt-4 text-sm text-[#796b5d]">
                            Loading {title.toLowerCase()}...
                        </p>
                    </div>
                ) : error ? (
                    <div className="rounded-2xl border border-red-500/20 bg-white px-6 py-12 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                            <AlertCircle size={24} />
                        </div>
                        <p className="mt-4 font-medium text-[#211A29]">
                            Couldn't load the list
                        </p>
                        <p className="mx-auto mt-2 max-w-sm text-sm text-[#796b5d]">
                            {error}
                        </p>
                        <button
                            type="button"
                            onClick={() => setRetryCount((count) => count + 1)}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#87472b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a45b37]"
                        >
                            <RefreshCw size={16} />
                            Try again
                        </button>
                    </div>
                ) : users.length === 0 ? (
                    <div className="rounded-2xl border border-[#e8ded2] bg-white px-6 py-14 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#c58a68]/15 bg-[#a45b37]/10 text-[#a45b37]">
                            <UserRound size={27} strokeWidth={1.7} />
                        </div>
                        <h3 className="mt-5 text-lg font-semibold">
                            No {title.toLowerCase()} yet
                        </h3>
                        <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#796b5d]">
                            {isFollowers
                                ? "When people follow your profile, they'll appear here."
                                : "People you follow will appear here."}
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate("/")}
                            className="mt-6 rounded-xl border border-[#c58a68]/20 bg-[#a45b37]/10 px-4 py-2.5 text-sm font-semibold text-[#a45b37] transition hover:bg-[#a45b37]/15"
                        >
                            Explore GreyPost
                        </button>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-[#e8ded2] bg-white">
                        {users.map((user, index) => {
                            const profileImage = getProfileImage(user);

                            return (
                                <button
                                    key={user._id}
                                    type="button"
                                    onClick={() =>
                                        navigate(
                                            `/profile/${encodeURIComponent(user.username)}`
                                        )
                                    }
                                    className={`group flex w-full min-w-0 items-center gap-3 px-4 py-4 text-left transition hover:bg-[#a45b37]/[0.06] sm:gap-4 sm:px-5 ${
                                        index !== users.length - 1
                                            ? "border-b border-[#e8ded2]"
                                            : ""
                                    }`}
                                >
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e8ded2] bg-[#eee5da]">
                                        {profileImage ? (
                                            <img
                                                src={profileImage}
                                                alt={user.username || "User"}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <UserRound
                                                size={23}
                                                className="text-[#796b5d]"
                                            />
                                        )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-[#352b23] transition group-hover:text-[#a45b37] sm:text-base">
                                            {user.name || user.username}
                                        </p>
                                        <p className="mt-1 truncate text-sm text-[#998777]">
                                            @{user.username}
                                        </p>
                                    </div>

                                    <ChevronRight
                                        size={19}
                                        className="shrink-0 text-[#a99a8b] transition group-hover:translate-x-0.5 group-hover:text-[#a45b37]"
                                    />
                                </button>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
}

export default FollowList;
