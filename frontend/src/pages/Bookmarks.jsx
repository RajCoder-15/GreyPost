import { API_URL } from "../api";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Bookmark, LoaderCircle } from "lucide-react";
import Navbar from "../Components/Navbar";
import PostCard from "../Components/PostCard";

function Bookmarks() {
    const navigate = useNavigate();
    const mountedRef = useRef(true);

    const [posts, setPosts] = useState([]);
    const [currentUserId, setCurrentUserId] = useState("");
    const [followingIds, setFollowingIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };
    }, []);

    const loadBookmarks = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/bookmarks`, {
                credentials: "include"
            });

            if (response.status === 401 || response.status === 403) {
                navigate("/login");
                return;
            }

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || "Unable to load saved stories");
            }

            if (!mountedRef.current) return;

            setPosts(data.posts || []);
            setCurrentUserId(data.currentUserId || "");
            setFollowingIds(
                (data.following || []).map(user => String(user?._id || user))
            );
            setError("");
        } catch (err) {
            if (mountedRef.current) {
                setError(err.message || "Something went wrong");
            }
        } finally {
            if (mountedRef.current) setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        loadBookmarks();
    }, [loadBookmarks]);

    function getImageUrl(path) {
        if (!path || path === "default.webp") return "";
        if (path.startsWith("http")) return path;

        return `${API_URL}/${path.replace(/^\/+/, "")}`;
    }

    // when a story is un-saved here, remove it from the page right away
    function handleBookmarkChange(postId, isSaved) {
        if (!isSaved) {
            setPosts(previous => previous.filter(post => post._id !== postId));
        }
    }

    return (
        <div
            className="min-h-screen transition-colors duration-300"
            style={{ backgroundColor: "var(--gp-bg, #F8EDEA)", color: "var(--gp-text, #211A29)" }}
        >
            <Navbar />

            <main className="mx-auto max-w-[1440px] px-5 pb-16 pt-6 sm:px-8 lg:px-12">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="mb-5 inline-flex items-center gap-2 text-sm text-ink-muted transition hover:opacity-80"
                >
                    <ArrowLeft size={17} />
                    Back
                </button>

                <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                        <h1 className="font-serif text-[32px] font-bold tracking-tight text-ink">
                            Saved stories
                        </h1>
                        <p className="mt-1 text-sm text-ink-muted">
                            Stories you bookmarked, newest first.
                        </p>
                    </div>

                    {!loading && !error && posts.length > 0 && (
                        <span className="shrink-0 rounded-full bg-[#F0E4F5] px-4 py-2 text-[13px] font-semibold text-[#6B3F8A]">
                            {posts.length} {posts.length === 1 ? "story" : "stories"}
                        </span>
                    )}
                </div>

                {loading ? (
                    <div className="flex min-h-[300px] items-center justify-center gap-3 text-ink-muted">
                        <LoaderCircle size={20} className="animate-spin" />
                        Loading saved stories...
                    </div>
                ) : error ? (
                    <div className="rounded-2xl bg-white p-8 text-center text-red-600">
                        {error}
                    </div>
                ) : posts.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#DCCBDD] bg-[#FAF0F1] px-6 py-16 text-center">
                        <Bookmark className="mx-auto text-[#A17AA2]" size={30} />

                        <h2 className="mt-4 font-serif text-2xl text-[#49374D]">
                            Nothing saved yet
                        </h2>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#897A8D]">
                            Tap the bookmark icon on any story to keep it here for later.
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/")}
                            className="mt-6 rounded-full bg-[#4A2650] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#623468]"
                        >
                            Explore stories
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {posts.map(post => {
                            const author = post.user || {};

                            return (
                                <div key={post._id} className="flex h-full min-w-0 flex-col">
                                    <PostCard
                                        postId={post._id}
                                        title={post.title}
                                        category={post.category}
                                        date={post.date}
                                        username={author.username || author.name || "User"}
                                        userId={author._id}
                                        currentUserId={currentUserId}
                                        profilepic={author.profilepic}
                                        image={getImageUrl(post.image)}
                                        caption={post.content}
                                        likes={post.likes || []}
                                        commentsCount={post.commentsCount || 0}
                                        isFollowing={followingIds.includes(String(author._id))}
                                        bookmarked
                                        onBookmarkChange={handleBookmarkChange}
                                        variant="default"
                                    />
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}

export default Bookmarks;