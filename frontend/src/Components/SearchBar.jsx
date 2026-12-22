import { API_URL } from "../api";

import { useState } from "react";
import {
    Search,
    UserRound,
    LoaderCircle,
    AlertCircle,
    Users,
    ArrowUpRight
} from "lucide-react";
import { useNavigate } from "react-router-dom";

function SearchBar() {
    const [search, setSearch] = useState("");
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [hasSearched, setHasSearched] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();

        const query = search.trim();

        if (!query) {
            setUsers([]);
            setError("");
            setHasSearched(false);
            setLoading(false);
            return;
        }

        setUsers([]);
        setLoading(true);
        setError("");
        setHasSearched(true);

        try {
            const response = await fetch(
                `${API_URL}/search?q=${encodeURIComponent(query)}`,
                { credentials: "include" }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Search failed.");
            }

            const results = Array.isArray(data)
                ? data
                : Array.isArray(data.users)
                    ? data.users
                    : [];

            setUsers(results);
        } catch (err) {
            setError(err.message || "Something went wrong.");
            setUsers([]);
        } finally {
            setLoading(false);
        }
    }

    function handleInputChange(e) {
        setSearch(e.target.value);
        setHasSearched(false);
        setError("");
        setUsers([]);
    }

    function getProfileImage(user) {
        if (!user.profilepic || user.profilepic === "default.webp") {
            return null;
        }

        return user.profilepic.startsWith("http")
            ? user.profilepic
            : `${API_URL}/${user.profilepic.replace(/^\/+/, "")}`;
    }

    function openProfile(username) {
        setSearch("");
        setUsers([]);
        setError("");
        setHasSearched(false);

        navigate(`/profile/${encodeURIComponent(username)}`);
    }

    const showResults = loading || error || users.length > 0 ||
        (hasSearched && !loading);

    return (
        <div className="relative w-full min-w-0">
            <form
                onSubmit={handleSubmit}
                className="flex w-full min-w-0 items-center gap-1"
            >
                <div className="relative min-w-0 flex-1">
                    <Search
                        size={17}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8A7D8E]"
                    />

                    <input
                        type="search"
                        placeholder="Search users..."
                        value={search}
                        onChange={handleInputChange}
                        autoComplete="off"
                        aria-label="Search users"
                        style={{ backgroundColor: "var(--gp-surface, #FFFFFF)", color: "#211A29", caretColor: "#6B2FA0" }}
                        className="w-full min-w-0 rounded-full border border-[#E5D9E8] py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-[#8A7D8E] focus:border-[#6B2FA0]/60 focus:ring-2 focus:ring-[#6B2FA0]/15 sm:pl-10 sm:pr-4"
                    />
                </div>

                <button
                    type="submit"
                    aria-label="Search users"
                    disabled={loading || !search.trim()}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#5B3A78] transition hover:bg-[#6B2FA0]/10 hover:text-[#6B2FA0] disabled:cursor-not-allowed disabled:opacity-40"
                >
                    {loading ? (
                        <LoaderCircle size={18} className="animate-spin" />
                    ) : (
                        <Search size={18} />
                    )}
                </button>
            </form>

            {showResults && (
                <div className="absolute left-0 top-full z-50 mt-2 max-h-80 w-full min-w-[250px] overflow-hidden rounded-2xl border border-[#E5D9E8] bg-white shadow-2xl shadow-[#492747]/20">
                    <div className="flex items-center gap-2 border-b border-[#E5D9E8] px-4 py-3">
                        <Users size={15} className="text-[#6B2FA0]" />
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#6F6474]">
                            {loading ? "Searching" : error ? "Search error" : "People"}
                        </span>

                        {!loading && !error && users.length > 0 && (
                            <span className="ml-auto rounded-md bg-[#6B2FA0]/10 px-2 py-0.5 text-xs font-medium text-[#6B2FA0]">
                                {users.length}
                            </span>
                        )}
                    </div>

                    <div className="max-h-64 overflow-y-auto">
                        {loading && (
                            <div className="flex items-center justify-center gap-3 px-4 py-8 text-sm text-[#6F6474]">
                                <LoaderCircle size={18} className="animate-spin text-[#6B2FA0]" />
                                Finding people...
                            </div>
                        )}

                        {error && (
                            <div role="alert" className="flex items-start gap-3 px-4 py-5">
                                <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
                                <p className="text-sm leading-5 text-red-600">
                                    {error}
                                </p>
                            </div>
                        )}

                        {!loading && !error && users.length > 0 && (
                            <div className="p-1.5">
                                {users.map((user) => {
                                    const profileImage = getProfileImage(user);

                                    return (
                                        <button
                                            key={user._id}
                                            type="button"
                                            onClick={() => openProfile(user.username)}
                                            className="group flex w-full min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[#6B2FA0]/[0.08]"
                                        >
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5D9E8] bg-[#F0E4F5] transition group-hover:border-[#9A6FB5]/30">
                                                {profileImage ? (
                                                    <img
                                                        src={profileImage}
                                                        alt={user.username || "User"}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <UserRound
                                                        size={20}
                                                        className="text-[#6F6474] transition group-hover:text-[#6B2FA0]"
                                                    />
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold text-[#211A29] transition group-hover:text-[#6B2FA0]">
                                                    {user.name || user.username}
                                                </p>
                                                <p className="mt-0.5 truncate text-xs text-[#8A7D8E]">
                                                    @{user.username}
                                                </p>
                                            </div>

                                            <ArrowUpRight
                                                size={16}
                                                className="shrink-0 text-[#A99AAD] opacity-0 transition group-hover:translate-x-0.5 group-hover:text-[#6B2FA0] group-hover:opacity-100"
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {!loading && !error && hasSearched && users.length === 0 && (
                            <div className="px-4 py-8 text-center">
                                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0E4F5] text-[#6F6474]">
                                    <Users size={20} />
                                </div>
                                <p className="mt-3 text-sm font-medium text-[#3A2D3F]">
                                    No users found
                                </p>
                                <p className="mt-1 text-xs text-[#8A7D8E]">
                                    Try another name or username.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default SearchBar;