import { API_URL } from "../api";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Components/Navbar";
import PostCard from "../Components/PostCard";
import { LoaderCircle, BookOpen } from "lucide-react";


const cards = [
  {
    variant: "featured",
    position: "xl:[grid-column:1/span_12] xl:[grid-row:1/span_2]"
  },
  {
    variant: "technology",
    position: "xl:[grid-column:13/span_6] xl:[grid-row:1/span_1]"
  },
  {
    variant: "productivity",
    position: "xl:[grid-column:19/span_6] xl:[grid-row:1/span_2]"
  },
  {
    variant: "lifestyle",
    position: "xl:[grid-column:1/span_7] xl:[grid-row:3/span_1]"
  },
  {
    variant: "developer",
    position: "xl:z-10 xl:[grid-column:8/span_7] xl:[grid-row:2/span_2]"
  },
  {
    variant: "personal",
    position: "xl:[grid-column:15/span_10] xl:[grid-row:3/span_1]"
  }
];

const animationStyles = `
  @keyframes gpFadeUp {
    from {
      opacity: 0;
      transform: translateY(16px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .gp-card-wrap {
    animation: gpFadeUp 0.55s ease-out backwards;
    transition: transform 0.3s ease, filter 0.3s ease;
  }

  .gp-card-wrap:hover {
    transform: translateY(-6px);
    filter: drop-shadow(0 14px 22px rgba(73, 39, 71, 0.16));
    z-index: 20;
  }

  .gp-banner-flowers {
    animation: gpFadeUp 0.8s ease-out 0.1s backwards;
  }

  @media (prefers-reduced-motion: reduce) {
    .gp-card-wrap,
    .gp-banner-flowers {
      animation: none;
      transition: none;
    }

    .gp-card-wrap:hover {
      transform: none;
    }
  }
`;

function Home() {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [followingIds, setFollowingIds] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Loads the feed. Also used after writing a new post, so no manual refresh is needed.
  const fetchFeed = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/getFeed`, {
        credentials: "include"
      });

      if (response.status === 401 || response.status === 403) {
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load feed");
      }

      if (!mountedRef.current) return;

      setPosts(data.posts || []);
      setCurrentUserId(data.currentUserId || "");

      setFollowingIds(
        (data.following || []).map(user => String(user?._id || user))
      );
      setBookmarkedIds((data.bookmarks || []).map(String));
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
    fetchFeed();
  }, [fetchFeed]);

  // Quietly refresh when the user comes back to this tab
  useEffect(() => {
    function refreshWhenVisible() {
      if (document.visibilityState === "visible") {
        fetchFeed();
      }
    }

    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [fetchFeed]);

  useEffect(() => {
    function handleCategoryChange(event) {
      setSelectedCategory(event.detail || "All");
    }

    window.addEventListener(
      "greypost-category-change",
      handleCategoryChange
    );

    return () => {
      window.removeEventListener(
        "greypost-category-change",
        handleCategoryChange
      );
    };
  }, []);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === "All") return posts;

    return posts.filter(post =>
      String(post.category || "").toLowerCase() ===
      selectedCategory.toLowerCase()
    );
  }, [posts, selectedCategory]);

  function getImageUrl(path) {
    if (!path || path === "default.webp") return "";
    if (path.startsWith("http")) return path;

    return `${API_URL}/${path.replace(/^\/+/, "")}`;
  }

  function renderPost(post, index) {
    const layout = cards[index % 6];
    const author = post.user || {};

    return (
      <div
        key={post._id}
        style={{ animationDelay: `${(index % 6) * 80}ms` }}
        className={`gp-card-wrap min-h-0 min-w-0 ${layout.position}`}
      >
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
          bookmarked={bookmarkedIds.includes(String(post._id))}
          isFollowing={followingIds.includes(String(author._id))}
          variant={layout.variant}
        />
      </div>
    );
  }

  const postGroups = [];

  for (let i = 0; i < filteredPosts.length; i += 6) {
    postGroups.push(filteredPosts.slice(i, i + 6));
  }

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{ backgroundColor: "var(--gp-bg, #F8EDEA)", color: "var(--gp-text, #211A29)" }}
    >
      <style>{animationStyles}</style>

      <Navbar onPostCreated={fetchFeed} />

      <main className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12">

        <section className="relative isolate flex min-h-[170px] items-center overflow-hidden py-7 sm:min-h-[185px]">
          <div className="relative z-20">
            <p className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#7B3F98]">
              The GreyPost Journal
            </p>

            <h1 className="font-serif text-[36px] font-bold leading-[1.1] tracking-tight text-ink sm:text-[42px] lg:text-[46px]">
              Discover something{" "}
              <span className="text-[#6B2FA0]">new.</span>
            </h1>

            <p className="mt-3 text-[17px] text-ink-muted">
              From the community
            </p>
          </div>

          <div className="gp-banner-flowers pointer-events-none absolute right-0 top-0 h-full w-[52%] overflow-hidden">
            <svg
              viewBox="0 0 560 200"
              className="absolute right-0 top-0 h-full w-full"
              fill="none"
              preserveAspectRatio="xMaxYMid slice"
            >
              <defs>
                <linearGradient id="gpWash" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0" stopColor="#EFE4F6" stopOpacity="0" />
                  <stop offset=".45" stopColor="#EADDF4" stopOpacity=".85" />
                  <stop offset="1" stopColor="#F1E6F8" stopOpacity=".95" />
                </linearGradient>

                <g id="gpPeony" strokeWidth="1" strokeLinejoin="round">
                  <g fill="#E6D3EC" stroke="#8A5F78">
                    {[0, 51, 103, 154, 206, 257, 309].map(a => (
                      <ellipse
                        key={a}
                        cx="0"
                        cy="-20"
                        rx="15"
                        ry="22"
                        transform={`rotate(${a})`}
                      />
                    ))}
                  </g>
                  <g fill="#C9A6BF" stroke="#8A5F78">
                    {[25, 85, 145, 205, 265, 325].map(a => (
                      <ellipse
                        key={a}
                        cx="0"
                        cy="-12"
                        rx="10"
                        ry="15"
                        transform={`rotate(${a})`}
                      />
                    ))}
                  </g>
                  <circle r="8" fill="#B58AA0" stroke="#8A5F78" />
                  <circle r="3.5" fill="#6B2FA0" />
                </g>
              </defs>

              <path
                d="M0 200 C70 150 120 95 215 105 C300 114 345 160 425 92 C470 55 520 38 560 30 L560 200 Z"
                fill="url(#gpWash)"
              />

              <g fill="#9AA58F" stroke="#6F7A66" strokeWidth="1">
                <ellipse cx="440" cy="146" rx="9" ry="24" transform="rotate(-65 440 146)" />
                <ellipse cx="452" cy="58" rx="9" ry="24" transform="rotate(-30 452 58)" />
                <ellipse cx="518" cy="122" rx="9" ry="24" transform="rotate(70 518 122)" />
                <ellipse cx="500" cy="14" rx="8" ry="20" transform="rotate(25 500 14)" />
              </g>

              <use href="#gpPeony" transform="translate(525 50) scale(0.65)" />
              <use href="#gpPeony" transform="translate(415 128) scale(0.5)" />
              <use href="#gpPeony" transform="translate(470 100)" />
            </svg>
          </div>
        </section>

        <section className="pt-2">
          <div className="mb-5">
            <h2 className="font-sans text-[30px] font-bold tracking-tight text-ink">
              Latest stories
            </h2>
          </div>

          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center gap-3 text-ink-muted">
              <LoaderCircle size={20} className="animate-spin" />
              Loading stories...
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-white p-8 text-center text-red-600">
              {error}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DCCBDD] bg-[#FAF0F1] px-6 py-16 text-center">
              <BookOpen className="mx-auto text-[#A17AA2]" size={30} />

              <h3 className="mt-4 font-serif text-2xl text-[#49374D]">
                No stories here yet
              </h3>

              <p className="mt-2 text-sm text-[#897A8D]">
                Be the first to share something with the community.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {postGroups.map((group, groupIndex) => (
                <div
                  key={groupIndex}
                  className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-[repeat(24,minmax(0,1fr))] xl:grid-rows-[280px_118px_280px]"
                >
                  {group.map((post, index) =>
                    renderPost(post, index)
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Home;