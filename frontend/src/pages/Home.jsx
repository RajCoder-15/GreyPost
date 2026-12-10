import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Components/Navbar";
import PostCard from "../Components/PostCard";
import { LoaderCircle, BookOpen, Sparkles } from "lucide-react";

/*
  Desktop (xl) layout: 24-column grid, 3 rows  -> 280px / 118px / 280px

  ┌───────────── featured ─────────────┬──── technology ────┬─ productivity ─┐
  │ (cols 1-12, rows 1-2, L-shaped)    │ cols 13-18, row 1  │ cols 19-24     │
  ├──────────────┬─────────────────────┤                    │ rows 1-2       │
  │              │                     │                    ├────────────────┤
  ├─ lifestyle ──┤   developer         ├──────── personal ──┴────────────────┤
  │ cols 1-7     │   cols 8-14, rows 2-3│ cols 15-24, row 3                   │
  └──────────────┴─────────────────────┴─────────────────────────────────────┘
*/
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

function Home() {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [followingIds, setFollowingIds] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchFeed() {
      try {
        const response = await fetch("http://localhost:3000/getFeed", {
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

        if (!active) return;

        setPosts(data.posts || []);
        setCurrentUserId(data.currentUserId || "");

        setFollowingIds(
          (data.following || []).map(user => String(user?._id || user))
        );
      } catch (err) {
        if (active) {
          setError(err.message || "Something went wrong");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchFeed();

    return () => {
      active = false;
    };
  }, [navigate]);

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

    return `http://localhost:3000/${path.replace(/^\/+/, "")}`;
  }

  function renderPost(post, index) {
    const layout = cards[index % 6];
    const author = post.user || {};

    return (
      <div
        key={post._id}
        className={`min-h-0 min-w-0 ${layout.position}`}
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
    <div className="min-h-screen bg-[#FFF8F5] text-[#211A29]">
      <Navbar />

      <main className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12">
        {/* ---------------- Hero ---------------- */}
        <section className="relative isolate flex min-h-[170px] items-center overflow-hidden py-7 sm:min-h-[185px]">
          <div className="relative z-20">
            <p className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#7B3F98]">
              The GreyPost Journal
            </p>

            <h1 className="font-serif text-[36px] font-bold leading-[1.1] tracking-tight text-[#211A29] sm:text-[42px] lg:text-[46px]">
              Discover something{" "}
              <span className="text-[#6B2FA0]">new.</span>
            </h1>

            <p className="mt-3 text-[17px] text-[#6F6474]">
              From the community
            </p>
          </div>

          <div className="pointer-events-none absolute right-0 top-0 h-full w-[52%] overflow-hidden">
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
              </defs>

              <path
                d="M0 200 C70 150 120 95 215 105 C300 114 345 160 425 92 C470 55 520 38 560 30 L560 200 Z"
                fill="url(#gpWash)"
              />

              <path
                d="M395 150 C440 120 480 85 545 40"
                stroke="#9A6F88"
                strokeWidth="1.5"
                strokeLinecap="round"
              />

              <g fill="#B58AA0" stroke="#8A5F78" strokeWidth="1">
                <path d="M420 132 C398 112 394 94 403 80 C422 90 430 112 420 132Z" />
                <path d="M446 112 C438 90 446 72 463 65 C472 84 464 102 446 112Z" />
                <path d="M472 92 C453 74 452 56 463 43 C482 57 485 76 472 92Z" />
                <path d="M498 72 C494 52 503 36 520 31 C527 50 516 66 498 72Z" />
                <path d="M520 54 C506 38 508 22 519 12 C535 25 535 42 520 54Z" />
                <path d="M432 140 C412 146 396 140 388 128 C406 122 424 128 432 140Z" />
              </g>
            </svg>
          </div>
        </section>

        {/* ---------------- Latest stories ---------------- */}
        <section className="pt-2">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="font-sans text-[24px] font-bold tracking-tight text-[#211A29] sm:text-[26px]">
              Latest stories
            </h2>

            <div className="flex items-center gap-5">
              <span className="hidden items-center gap-2 rounded-full bg-[#F0E4F5] px-4 py-2 text-[13px] font-semibold text-[#6B3F8A] sm:flex">
                <Sparkles size={15} />
                Editor's pick
              </span>

              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className="flex items-center gap-2 text-[14px] font-bold text-[#211A29] hover:text-[#80518A]"
              >
                More perspectives <span className="text-lg">→</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center gap-3 text-[#817482]">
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