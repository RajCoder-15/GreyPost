import { API_URL } from "../api";
import { useState, useEffect, useCallback, useRef } from "react";
import {
    Plus,
    UserRound,
    Search,
    X,
    Bell,
    House,
    LogOut,
    ListFilter,
    ChevronDown,
    Check,
    Palette,
    Bookmark
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import SearchBar from "./SearchBar";
import CreatePostModal from "./CreatePostModal";
import AssistantLauncher from "./AssistantLauncher";
import {
    themeOptions,
    DEFAULT_THEME,
    getSavedTheme,
    applyTheme
} from "../utils/theme";

const categories = [
    "All",
    "Technology",
    "Productivity",
    "Lifestyle",
    "Education",
    "Travel",
    "Personal",
    "Other"
];

function Navbar({ onPostCreated }) {
    const [showModal, setShowModal] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [showTheme, setShowTheme] = useState(false);
    const [activeTheme, setActiveTheme] = useState(getSavedTheme);
    const [loggingOut, setLoggingOut] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [activeCategory, setActiveCategory] = useState("All");

    const navigate = useNavigate();
    const filterRef = useRef(null);
    const themeRef = useRef(null);

    const isCustomTheme = !themeOptions.some(
        option => option.color.toLowerCase() === activeTheme.toLowerCase()
    );
   

    const fetchUnreadCount = useCallback(async () => {
        try {
            const response = await fetch(
                `${API_URL}/notifications/unread-count`,
                { credentials: "include" }
            );

            if (!response.ok) return;

            const data = await response.json();
            setUnreadCount(data.count || 0);
        } catch (error) {
            console.error("Failed to fetch unread count:", error);
        }
    }, []);

    useEffect(() => {
        fetchUnreadCount();

        const interval = setInterval(fetchUnreadCount, 30000);

        return () => clearInterval(interval);
    }, [fetchUnreadCount]);

    useEffect(() => {
        applyTheme(activeTheme, false);
    }, [activeTheme]);

    useEffect(() => {
        const onCategory = event => {
            setActiveCategory(event.detail || "All");
        };

        window.addEventListener("greypost-category-change", onCategory);

        return () => {
            window.removeEventListener(
                "greypost-category-change",
                onCategory
            );
        };
    }, []);

    useEffect(() => {
        function handleOutsideClick(event) {
            if (
                filterRef.current &&
                !filterRef.current.contains(event.target)
            ) {
                setShowFilters(false);
            }

            if (
                themeRef.current &&
                !themeRef.current.contains(event.target)
            ) {
                setShowTheme(false);
            }
        }

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, []);

    function chooseCategory(category) {
        setActiveCategory(category);
        setShowFilters(false);

        window.dispatchEvent(
            new CustomEvent("greypost-category-change", {
                detail: category
            })
        );

        if (window.location.pathname !== "/") {
            navigate("/");
        }
    }

    function chooseTheme(color) {
        setActiveTheme(color);
        applyTheme(color);
    }

    async function handleLogout() {
        if (loggingOut) return;

        setLoggingOut(true);

        try {
            const response = await fetch(
                `${API_URL}/logout`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            if (response.ok) {
                navigate("/login");
            }
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            setLoggingOut(false);
        }
    }

    return (
        <>
            <header
                className="sticky top-0 z-50 border-b border-[#EFE4EC] backdrop-blur-xl"
                style={{
                    backgroundColor:
                        "var(--gp-nav-bg, rgba(255, 251, 249, 0.95))"
                }}
            >
                <nav className="mx-auto flex min-h-[74px] max-w-[1440px] items-center gap-3 px-5 sm:gap-4 sm:px-8 lg:px-12">

                    {showSearch ? (
                        <>
                            <div className="min-w-0 flex-1">
                                <SearchBar />
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowSearch(false)}
                                aria-label="Close search"
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#492747] hover:bg-[#EAE0F4]"
                            >
                                <X size={20} />
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                onClick={() => navigate("/")}
                                className="shrink-0 font-serif text-[25px] font-bold tracking-tight text-[#211A29]"
                            >
                                GreyPost<span className="text-[#6B2FA0]">.</span>
                            </button>

                            <div className="relative shrink-0" ref={filterRef}>
                                <div className="relative" ref={filterRef}>
                                    <button
                                        type="button"
                                        onClick={() => setShowFilters(previous => !previous)}
                                        aria-label="Filter stories"
                                        aria-expanded={showFilters}
                                        className={`flex h-11 items-center gap-2 rounded-full border px-4 transition ${
                                            showFilters || activeCategory !== "All"
                                                ? "border-[#D9C4DF] bg-[#EAE0F4] text-[#593568]"
                                                : "border-transparent text-[#2B2230] hover:border-[#E8DCE8] hover:bg-[#F3EAF4]"
                                        }`}
                                    >
                                        <ListFilter size={20} />

                                        <span className="hidden text-sm font-medium sm:inline">
                                            {activeCategory === "All"
                                                ? "Filter"
                                                : activeCategory}
                                        </span>

                                        <ChevronDown
                                            size={15}
                                            className={`hidden transition-transform sm:block ${
                                                showFilters ? "rotate-180" : ""
                                            }`}
                                        />
                                    </button>

                                    {showFilters && (
                                        <div className="absolute left-1/2 top-[calc(100%+14px)] z-[100] w-[230px] -translate-x-1/2 overflow-hidden rounded-2xl border border-[#EADDE7] bg-[#FFFBF9] p-2 shadow-[0_15px_45px_rgba(73,39,71,0.15)]">
                                            <div className="px-3 pb-2 pt-2">
                                                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A829B]">
                                                    Browse stories
                                                </p>
                                            </div>

                                            <div className="max-h-[65vh] overflow-y-auto">
                                                {categories.map(category => (
                                                    <button
                                                        type="button"
                                                        key={category}
                                                        onClick={() => chooseCategory(category)}
                                                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${
                                                            activeCategory === category
                                                                ? "bg-[#EAE0F4] font-semibold text-[#593568]"
                                                                : "text-[#352B38] hover:bg-[#F5EDF5]"
                                                        }`}
                                                    >
                                                        <span>
                                                            {category === "All"
                                                                ? "All stories"
                                                                : category}
                                                        </span>

                                                        {activeCategory === category && (
                                                            <Check
                                                                size={16}
                                                                className="text-[#75418C]"
                                                            />
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setShowSearch(true)}
                                    aria-label="Search"
                                    className="flex h-10 w-10 items-center justify-center rounded-full text-[#2B2230] transition hover:bg-[#F0E5F1]"
                                >
                                    <Search size={21} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => navigate("/notifications")}
                                    aria-label="Notifications"
                                    className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#2B2230] transition hover:bg-[#F0E5F1]"
                                >
                                    <Bell size={21} />

                                    {unreadCount > 0 && (
                                        <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#6B2FA0] px-1 text-[9px] font-bold text-white">
                                            {unreadCount > 99 ? "99+" : unreadCount}
                                        </span>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => navigate("/")}
                                    aria-label="Home"
                                    className="flex h-10 w-10 items-center justify-center rounded-full text-[#2B2230] transition hover:bg-[#F0E5F1]"
                                >
                                    <House size={21} />
                                </button>

                                
                                <button
                                    type="button"
                                    onClick={() => navigate("/bookmarks")}
                                    aria-label="Saved stories"
                                    title="Saved stories"
                                    className="hidden h-10 w-10 items-center justify-center rounded-full text-[#2B2230] transition hover:bg-[#F0E5F1] sm:flex"
                                >
                                    <Bookmark size={21} />
                                </button>

                                <div className="relative" ref={themeRef}>
                                    <button
                                        type="button"
                                        onClick={() => setShowTheme(previous => !previous)}
                                        aria-label="Change page theme"
                                        aria-expanded={showTheme}
                                        className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                                            showTheme
                                                ? "bg-[#EAE0F4] text-[#593568]"
                                                : "text-[#2B2230] hover:bg-[#F0E5F1]"
                                        }`}
                                    >
                                        <Palette size={21} />
                                    </button>

                                    {showTheme && (
                                        <div className="absolute right-0 top-[calc(100%+14px)] z-[100] w-[280px] rounded-2xl border border-[#EADDE7] bg-[#FFFBF9] p-4 shadow-[0_15px_45px_rgba(73,39,71,0.15)]">
                                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A829B]">
                                                Page theme
                                            </p>

                                            <div className="mt-3 grid grid-cols-4 gap-x-2 gap-y-3">
                                                {themeOptions.map(option => {
                                                    const selected =
                                                        option.color.toLowerCase() ===
                                                        activeTheme.toLowerCase();

                                                    return (
                                                        <button
                                                            type="button"
                                                            key={option.color}
                                                            onClick={() => chooseTheme(option.color)}
                                                            title={`${option.name} ${option.color}`}
                                                            className="flex flex-col items-center gap-1.5"
                                                        >
                                                            <span
                                                                className={`flex h-10 w-10 items-center justify-center rounded-full border border-black/15 transition ${
                                                                    selected
                                                                        ? "ring-2 ring-[#6B2FA0] ring-offset-2 ring-offset-[#FFFBF9]"
                                                                        : "hover:scale-105"
                                                                }`}
                                                                style={{ backgroundColor: option.color }}
                                                            >
                                                                {selected && (
                                                                    <Check
                                                                        size={16}
                                                                        className="text-[#6B2FA0]"
                                                                    />
                                                                )}
                                                            </span>

                                                            <span className="text-[11px] text-[#6F6474]">
                                                                {option.name}
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            <div className="mt-4 border-t border-[#EFE4EC] pt-3">
                                                <label className="flex cursor-pointer items-center gap-3">
                                                    <span
                                                        className={`relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/15 ${
                                                            isCustomTheme
                                                                ? "ring-2 ring-[#6B2FA0] ring-offset-2 ring-offset-[#FFFBF9]"
                                                                : ""
                                                        }`}
                                                        style={{
                                                            background:
                                                                "conic-gradient(#f87171, #fbbf24, #a3e635, #22d3ee, #818cf8, #e879f9, #f87171)"
                                                        }}
                                                    >
                                                        {isCustomTheme && (
                                                            <span
                                                                className="h-5 w-5 rounded-full border border-white"
                                                                style={{ backgroundColor: activeTheme }}
                                                            />
                                                        )}

                                                        <input
                                                            type="color"
                                                            value={activeTheme}
                                                            onChange={event => chooseTheme(event.target.value)}
                                                            aria-label="Pick a custom background color"
                                                            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                                                        />
                                                    </span>

                                                    <span className="min-w-0">
                                                        <span className="block text-sm font-medium text-[#352B38]">
                                                            Custom color
                                                        </span>
                                                        <span className="block text-xs uppercase text-[#897A8D]">
                                                            {activeTheme}
                                                        </span>
                                                    </span>
                                                </label>

                                               

                                                <button
                                                    type="button"
                                                    onClick={() => chooseTheme(DEFAULT_THEME)}
                                                    className="mt-3 w-full rounded-full border border-[#E6D9E3] py-2 text-xs font-medium text-[#593568] transition hover:bg-[#F0E5F1]"
                                                >
                                                    Reset to default
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowModal(true)}
                                    className="ml-1 flex h-11 items-center gap-2 rounded-full bg-[#4A2650] px-3.5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(74,38,80,0.18)] transition hover:bg-[#623468] sm:px-5 sm:text-[15px]"
                                >
                                    <Plus size={18} />
                                    <span>Write</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => navigate("/profile")}
                                    aria-label="Profile"
                                    className="ml-1 flex h-11 w-11 items-center justify-center rounded-full border border-[#E6D9E3] bg-white/60 text-[#2B2230] transition hover:bg-[#F0E5F1]"
                                >
                                    <UserRound size={20} />
                                </button>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    disabled={loggingOut}
                                    aria-label="Logout"
                                    className="hidden h-10 w-10 items-center justify-center rounded-full text-[#2B2230] transition hover:bg-red-50 hover:text-red-600 sm:flex"
                                >
                                    <LogOut size={19} />
                                </button>
                            </div>
                        </>
                    )}
                </nav>
            </header>

            {!showModal && <AssistantLauncher />}

            {showModal && (
                <CreatePostModal
                    onClose={() => setShowModal(false)}
                    onPostCreated={onPostCreated}
                />
            )}
        </>
    );
}

export default Navbar;