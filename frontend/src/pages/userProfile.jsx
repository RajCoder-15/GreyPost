import { API_URL } from "../api";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UserRound, Users, FileText, Image as ImageIcon } from "lucide-react";
import PostCard from "../Components/PostCard";

function UserProfile() {
    const { username } = useParams();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [following, setFollowing] = useState(false);
    const [followLoading, setFollowLoading] = useState(false);

    useEffect(() => {
        let active = true;

        async function fetchProfile() {
            setLoading(true);
            setError("");

            try {
                const response = await fetch(
                    `${API_URL}/profile/${username}`,
                    { credentials: "include" }
                );

                if (response.status === 401) {
                    navigate("/login");
                    return;
                }

                if (!response.ok) {
                    throw new Error(
                        response.status === 404
                            ? "User not found"
                            : "Failed to load profile"
                    );
                }

                const data = await response.json();

                if (active) {
                    setProfile(data);
                }
            } catch (err) {
                if (active) {
                    setError(err.message || "Failed to load profile");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchProfile();

        return () => {
            active = false;
        };
    }, [username, navigate]);

    useEffect(() => {
        if (profile?.user && profile?.currentUser) {
            const isUserFollowing = (profile.currentUser.following || []).some(
                (id) => id.toString() === profile.user._id.toString()
            );

            setFollowing(isUserFollowing);
        }
    }, [profile]);

    function getImageUrl(image) {
        if (!image || image === "default.webp") return "";
        if (image.startsWith("http")) return image;

        return `${API_URL}/${image.replace(/^\/+/, "")}`;
    }

    async function toggleFollow() {
        if (!profile?.user || !profile?.currentUser) return;

        const user = profile.user;
        const currentUser = profile.currentUser;

        if (user._id.toString() === currentUser._id.toString()) return;

        const wasFollowing = following;
        const endpoint = wasFollowing ? "unfollow" : "follow";

        setFollowLoading(true);
        setError("");

        try {
            const response = await fetch(
                `${API_URL}/${endpoint}/${user._id}`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error("Failed to update follow status");
            }

            setProfile((previous) => {
                if (!previous) return previous;

                const currentId = previous.currentUser._id.toString();
                const targetId = previous.user._id.toString();

                const updatedFollowers = wasFollowing
                    ? previous.user.followers.filter(
                        (item) => item.toString() !== currentId
                    )
                    : [...previous.user.followers, previous.currentUser._id];

                const updatedFollowing = wasFollowing
                    ? previous.currentUser.following.filter(
                        (item) => item.toString() !== targetId
                    )
                    : [...previous.currentUser.following, previous.user._id];

                return {
                    ...previous,
                    user: {
                        ...previous.user,
                        followers: updatedFollowers
                    },
                    currentUser: {
                        ...previous.currentUser,
                        following: updatedFollowing
                    }
                };
            });
        } catch (err) {
            setError(err.message || "Failed to update follow status");
        } finally {
            setFollowLoading(false);
        }
    }

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-white text-[#66584b]">
                Loading profile...
            </main>
        );
    }

    if (error && !profile) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-white px-4 text-center text-red-400">
                {error}
            </main>
        );
    }

    if (!profile?.user || !profile?.currentUser) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-white text-[#66584b]">
                User not found
            </main>
        );
    }

    const user = profile.user;
    const currentUser = profile.currentUser;
    const isOwnProfile = user._id.toString() === currentUser._id.toString();
    const profileImage = getImageUrl(user.profilepic);
    const coverImage = getImageUrl(user.coverpic);
    const posts = user.posts || [];

    return (
        <main className="min-h-screen overflow-x-hidden px-3 py-6 text-[#352b23] sm:px-6 sm:py-10" style={{ backgroundColor: "var(--gp-bg, #F8EDEA)" }}>
            <section className="mx-auto w-full max-w-3xl">
                <div className="overflow-hidden rounded-2xl border border-[#e8ded2] bg-white sm:rounded-3xl">
                    <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-[#a45b37] via-[#d8bba7] to-[#eee5da] sm:h-56">
                        {coverImage && (
                            <img
                                src={coverImage}
                                alt={`${user.username}'s cover`}
                                className="absolute inset-0 h-full w-full object-cover"
                                onError={(event) => {
                                    event.currentTarget.style.display = "none";
                                }}
                            />
                        )}

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121218]/50 via-transparent to-black/10" />

                        {!coverImage && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <ImageIcon size={36} className="text-white/25" />
                            </div>
                        )}
                    </div>

                    <div className="px-4 pb-6 sm:px-7 sm:pb-8">
                        <div className="-mt-12 flex min-w-0 flex-col gap-4 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
                            <div className="relative z-10 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#fffdf9] bg-gradient-to-br from-[#b96e49] to-fuchsia-600 sm:h-32 sm:w-32">
                                {profileImage ? (
                                    <img
                                        src={profileImage}
                                        alt={user.username || "Profile picture"}
                                        className="h-full w-full object-cover"
                                        onError={(event) => {
                                            event.currentTarget.style.display = "none";
                                        }}
                                    />
                                ) : (
                                    <UserRound size={42} className="text-white" />
                                )}
                            </div>

                            {!isOwnProfile && (
                                <button
                                    type="button"
                                    onClick={toggleFollow}
                                    disabled={followLoading}
                                    className={`w-full rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50 sm:w-auto ${
                                        following
                                            ? "border border-white/10 bg-[#f4eee5] text-[#514438] hover:bg-white/10"
                                            : "bg-[#a45b37] text-white hover:bg-[#b96e49]"
                                    }`}
                                >
                                    {followLoading
                                        ? "Please wait..."
                                        : following
                                            ? "Following"
                                            : "Follow"}
                                </button>
                            )}
                        </div>

                        <div className="mt-5 min-w-0">
                            <h1 className="break-words text-2xl font-bold sm:text-3xl">
                                {user.name || user.username}
                            </h1>

                            <p className="mt-1 break-all text-sm text-[#796b5d]">
                                @{user.username}
                            </p>

                            <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-[#66584b]">
                                {user.bio || "No bio added yet."}
                            </p>
                        </div>

                        {error && (
                            <p className="mt-4 text-sm text-red-400">{error}</p>
                        )}

                        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
                            <div className="min-w-0 rounded-xl border border-[#e8ded2] bg-[#f4eee5] p-3 sm:p-4">
                                <FileText size={18} className="mb-2 text-[#a45b37]" />
                                <p className="text-xl font-bold">{posts.length}</p>
                                <p className="mt-1 text-xs text-[#796b5d] sm:text-sm">Posts</p>
                            </div>

                            <div className="min-w-0 rounded-xl border border-[#e8ded2] bg-[#f4eee5] p-3 sm:p-4">
                                <Users size={18} className="mb-2 text-fuchsia-300" />
                                <p className="text-xl font-bold">{user.followers?.length || 0}</p>
                                <p className="mt-1 text-xs text-[#796b5d] sm:text-sm">Followers</p>
                            </div>

                            <div className="min-w-0 rounded-xl border border-[#e8ded2] bg-[#f4eee5] p-3 sm:p-4">
                                <Users size={18} className="mb-2 text-indigo-300" />
                                <p className="text-xl font-bold">{user.following?.length || 0}</p>
                                <p className="mt-1 text-xs text-[#796b5d] sm:text-sm">Following</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mb-5 mt-8">
                    <h2 className="text-xl font-bold text-ink">Posts</h2>
                    <p className="mt-1 text-sm text-[#998777]">
                        Posts shared by @{user.username}
                    </p>
                </div>

                {posts.length > 0 ? (
                    <div className="space-y-5">
                        {posts.map((post) => (
                                <PostCard
                                    key={post._id}
                                    postId={post._id}
                                    title={post.title}
                                    category={post.category}
                                    date={post.date}
                                    profilepic={post.user?.profilepic || user.profilepic}
                                    commentsCount={post.commentsCount || 0}
                                    bookmarked={(currentUser.bookmarks || []).some(
                                        (id) => String(id) === String(post._id)
                                    )}
                                    username={post.user?.username || user.username}
                                    userId={post.user?._id || user._id}
                                    currentUserId={currentUser._id}
                                    variant="default"
                                    image={post.image
                                        ? getImageUrl(post.image)
                                        : ""}
                                    caption={post.content || ""}
                                    likes={post.likes || []}
                                    isFollowing={following}
                                />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white px-4 py-12 text-center">
                        <FileText size={30} className="mx-auto text-[#998777]" />
                        <p className="mt-4 font-medium">No posts yet</p>
                        <p className="mt-1 text-sm text-[#998777]">
                            When @{user.username} shares a post, it will appear here.
                        </p>
                    </div>
                )}
            </section>
        </main>
    );
}

export default UserProfile;
