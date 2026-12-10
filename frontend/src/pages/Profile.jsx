import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Pencil,
    Trash2,
    UserRound,
    FileText,
    LoaderCircle,
    ArrowUpRight,
    AtSign,
    Camera,
    ImagePlus,
    X
} from "lucide-react";
import Navbar from "../Components/Navbar";
import PostCard from "../Components/PostCard";

function Profile() {
    const navigate = useNavigate();
    const profileInputRef = useRef(null);
    const coverInputRef = useRef(null);
    const editPanelRef = useRef(null);

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingPost, setEditingPost] = useState(null);
    const [editCaption, setEditCaption] = useState("");
    const [saving, setSaving] = useState(false);
    const [deletingPostId, setDeletingPostId] = useState(null);
    const [uploadingType, setUploadingType] = useState("");
    const [uploadError, setUploadError] = useState("");
    const [previewProfile, setPreviewProfile] = useState("");
    const [previewCover, setPreviewCover] = useState("");
    const [selectedProfileFile, setSelectedProfileFile] = useState(null);
    const [selectedCoverFile, setSelectedCoverFile] = useState(null);

    async function loadProfile() {
        const authResponse = await fetch("http://localhost:3000/me", {
            credentials: "include"
        });

        if (!authResponse.ok) {
            navigate("/login");
            return null;
        }

        const response = await fetch("http://localhost:3000/profile", {
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Failed to load your profile.");
        }

        return response.json();
    }

    useEffect(() => {
        let isMounted = true;

        async function init() {
            try {
                const data = await loadProfile();

                if (isMounted && data) {
                    setProfile(data);
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.message || "Something went wrong.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        init();

        return () => {
            isMounted = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navigate]);

    // called by the Navbar "Write" modal after a new post is created
    async function refreshProfile() {
        try {
            const data = await loadProfile();
            if (data) setProfile(data);
        } catch (err) {
            console.error(err);
        }
    }

    useEffect(() => {
        return () => {
            if (previewProfile) URL.revokeObjectURL(previewProfile);
            if (previewCover) URL.revokeObjectURL(previewCover);
        };
    }, [previewProfile, previewCover]);

    function getImageUrl(image) {
        if (!image || image === "default.webp") return "";
        if (image.startsWith("http")) return image;
        return `http://localhost:3000/${image.replace(/^\/+/, "")}`;
    }

    function handleImageSelection(event, type) {
        const file = event.target.files?.[0];

        if (!file) return;

        setUploadError("");

        if (!file.type.startsWith("image/")) {
            setUploadError("Please select a valid image file.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setUploadError("Image size must be 5 MB or less.");
            event.target.value = "";
            return;
        }

        const previewUrl = URL.createObjectURL(file);

        if (type === "profile") {
            setPreviewProfile((previous) => {
                if (previous) URL.revokeObjectURL(previous);
                return previewUrl;
            });
            setSelectedProfileFile(file);
        } else {
            setPreviewCover((previous) => {
                if (previous) URL.revokeObjectURL(previous);
                return previewUrl;
            });
            setSelectedCoverFile(file);
        }

        event.target.value = "";
    }

    async function uploadImage(type) {
        const file = type === "profile" ? selectedProfileFile : selectedCoverFile;

        if (!file) return;

        const endpoint = type === "profile"
            ? "/profile/upload-picture"
            : "/profile/upload-cover";

        const formData = new FormData();
        formData.append("image", file);

        try {
            setUploadingType(type);
            setUploadError("");

            const response = await fetch(`http://localhost:3000${endpoint}`, {
                method: "POST",
                credentials: "include",
                body: formData
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || "Image upload failed.");
            }

            setProfile((previous) => ({
                ...previous,
                user: {
                    ...previous.user,
                    ...data.user
                }
            }));

            if (type === "profile") {
                setSelectedProfileFile(null);
                setPreviewProfile((previous) => {
                    if (previous) URL.revokeObjectURL(previous);
                    return "";
                });
            } else {
                setSelectedCoverFile(null);
                setPreviewCover((previous) => {
                    if (previous) URL.revokeObjectURL(previous);
                    return "";
                });
            }
        } catch (err) {
            setUploadError(err.message || "Could not upload image.");
        } finally {
            setUploadingType("");
        }
    }

    function cancelImageSelection(type) {
        if (type === "profile") {
            setSelectedProfileFile(null);
            setPreviewProfile((previous) => {
                if (previous) URL.revokeObjectURL(previous);
                return "";
            });
        } else {
            setSelectedCoverFile(null);
            setPreviewCover((previous) => {
                if (previous) URL.revokeObjectURL(previous);
                return "";
            });
        }

        setUploadError("");
    }

    async function deletePost(postId) {
        if (!window.confirm("Are you sure you want to delete this post?")) {
            return;
        }

        try {
            setDeletingPostId(postId);

            const response = await fetch(
                `http://localhost:3000/delete/${postId}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete post.");
            }

            setProfile((previous) => ({
                ...previous,
                user: {
                    ...previous.user,
                    posts: previous.user.posts.filter(
                        (post) => post._id !== postId
                    )
                }
            }));

            if (editingPost?._id === postId) {
                setEditingPost(null);
                setEditCaption("");
            }
        } catch (err) {
            alert(err.message || "Could not delete the post.");
        } finally {
            setDeletingPostId(null);
        }
    }

    function startEdit(post) {
        setEditingPost(post);
        setEditCaption(post.content || "");

        // wait for the edit panel to render, then bring it into view
        setTimeout(() => {
            editPanelRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }, 50);
    }

    async function updatePost(event) {
        event.preventDefault();

        if (!editingPost) return;

        try {
            setSaving(true);

            const response = await fetch(
                `http://localhost:3000/update/${editingPost._id}`,
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        content: editCaption
                    })
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || "Failed to update post.");
            }

            setProfile((previous) => ({
                ...previous,
                user: {
                    ...previous.user,
                    posts: previous.user.posts.map((post) =>
                        post._id === editingPost._id
                            ? { ...post, content: editCaption }
                            : post
                    )
                }
            }));

            setEditingPost(null);
            setEditCaption("");
        } catch (err) {
            alert(err.message || "Could not update the post.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#FFF8F5] px-4 text-[#211A29]">
                <div className="flex flex-col items-center gap-4">
                    <LoaderCircle size={34} className="animate-spin text-[#6B2FA0]" />
                    <p className="text-sm text-[#746878]">Loading your profile...</p>
                </div>
            </main>
        );
    }

    if (error || !profile?.user) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#FFF8F5] px-4 text-[#211A29]">
                <div className="w-full max-w-md rounded-[22px] border border-[#EADDE7] bg-white p-6 text-center sm:p-8">
                    <UserRound size={30} className="mx-auto mb-4 text-red-400" />
                    <h2 className="font-serif text-2xl font-bold">Profile unavailable</h2>
                    <p className="mt-2 break-words text-sm text-[#746878]">
                        {error || "We couldn't find your profile."}
                    </p>
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="mt-6 rounded-full bg-[#4A2650] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#623468]"
                    >
                        Go to Home
                    </button>
                </div>
            </main>
        );
    }

    const user = profile.user;
    const posts = user.posts || [];
    // this is the logged-in user's own profile, so fall back to user._id
    const currentUserId =
        profile.currentUser?._id || profile.currentUser?.userid || user._id || "";
    const followersCount = user.followers?.length || 0;
    const followingCount = user.following?.length || 0;
    const profileImage = getImageUrl(user.profilepic);
    const coverImage = getImageUrl(user.coverpic);
    const hasPendingUpload = selectedProfileFile || selectedCoverFile;

    return (
        <div className="min-h-screen bg-[#FFF8F5] text-[#211A29]">
            <Navbar onPostCreated={refreshProfile} />

            <main className="mx-auto max-w-[1440px] px-5 pb-16 pt-6 sm:px-8 lg:px-12">
                {/* ---------------- Cover ---------------- */}
                <section className="relative h-44 overflow-hidden rounded-[22px] bg-gradient-to-br from-[#5D3169] via-[#76517C] to-[#B79ACB] sm:h-56 lg:h-64">
                    {(previewCover || coverImage) && (
                        <img
                            src={previewCover || coverImage}
                            alt="Profile cover"
                            className="absolute inset-0 h-full w-full object-cover"
                        />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />

                    <button
                        type="button"
                        onClick={() => coverInputRef.current?.click()}
                        className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-[#3E2147] shadow-md backdrop-blur transition hover:bg-white sm:text-sm"
                    >
                        <ImagePlus size={16} />
                        Change cover
                    </button>

                    <input
                        ref={coverInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) => handleImageSelection(event, "cover")}
                    />
                </section>

                <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)]">
                    {/* ---------------- Sidebar ---------------- */}
                    <aside className="-mt-14 min-w-0 px-0 sm:-mt-16 lg:sticky lg:top-24 lg:self-start">
                        <div className="rounded-[22px] border border-[#EADDE7] bg-white p-6 shadow-[0_6px_20px_rgba(73,39,71,0.06)]">
                            <div className="relative h-28 w-28 shrink-0 rounded-full border-4 border-white bg-[#F2E5F0] shadow-md">
                                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full">
                                    {previewProfile || profileImage ? (
                                        <img
                                            src={previewProfile || profileImage}
                                            alt={user.username || "Profile"}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <UserRound size={44} className="text-[#76517C]" />
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => profileInputRef.current?.click()}
                                    aria-label="Change profile picture"
                                    title="Change profile picture"
                                    className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-white bg-[#4A2650] text-white transition hover:bg-[#623468]"
                                >
                                    <Camera size={15} />
                                </button>

                                <input
                                    ref={profileInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(event) => handleImageSelection(event, "profile")}
                                />
                            </div>

                            <div className="mt-4 min-w-0">
                                <h1 className="break-words font-serif text-[28px] font-bold leading-tight tracking-tight">
                                    {user.name || user.username || "User"}
                                </h1>
                                <p className="mt-1 flex min-w-0 items-start gap-1.5 text-sm text-[#746878]">
                                    <AtSign size={14} className="mt-0.5 shrink-0" />
                                    <span className="break-all">{user.username || "username"}</span>
                                </p>
                            </div>

                            <p className="mt-4 whitespace-pre-wrap break-words text-[14px] leading-6 text-[#5E5262] [overflow-wrap:anywhere]">
                                {user.bio || "No bio added yet. Tell people a little about yourself."}
                            </p>

                            <button
                                type="button"
                                onClick={() => navigate("/edit-profile")}
                                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#4A2650] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#623468]"
                            >
                                <Pencil size={15} />
                                Edit profile
                            </button>

                            <div className="mt-5 grid grid-cols-3 divide-x divide-[#EADDE7] rounded-2xl bg-[#FAF0F1] py-3 text-center">
                                <div className="px-2">
                                    <p className="text-xl font-bold tabular-nums">{posts.length}</p>
                                    <p className="mt-0.5 text-xs text-[#746878]">Posts</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => navigate("/profile/followers")}
                                    className="px-2 transition hover:text-[#6B2FA0]"
                                >
                                    <p className="text-xl font-bold tabular-nums">{followersCount}</p>
                                    <p className="mt-0.5 text-xs text-[#746878]">Followers</p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => navigate("/profile/following")}
                                    className="px-2 transition hover:text-[#6B2FA0]"
                                >
                                    <p className="text-xl font-bold tabular-nums">{followingCount}</p>
                                    <p className="mt-0.5 text-xs text-[#746878]">Following</p>
                                </button>
                            </div>

                            {uploadError && (
                                <div
                                    role="alert"
                                    className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                                >
                                    <p>{uploadError}</p>
                                    <button
                                        type="button"
                                        onClick={() => setUploadError("")}
                                        aria-label="Dismiss error"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            )}

                            {hasPendingUpload && (
                                <div className="mt-4 rounded-xl border border-[#E3D4EA] bg-[#F5ECF8] p-3">
                                    <p className="text-sm text-[#5B3A78]">
                                        {selectedProfileFile && selectedCoverFile
                                            ? "Profile picture and cover selected"
                                            : selectedProfileFile
                                                ? "New profile picture selected"
                                                : "New cover image selected"}
                                    </p>

                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {selectedProfileFile && (
                                            <button
                                                type="button"
                                                onClick={() => uploadImage("profile")}
                                                disabled={!!uploadingType}
                                                className="rounded-full bg-[#4A2650] px-4 py-2 text-xs font-semibold text-white hover:bg-[#623468] disabled:opacity-50"
                                            >
                                                {uploadingType === "profile" ? "Uploading..." : "Save picture"}
                                            </button>
                                        )}

                                        {selectedCoverFile && (
                                            <button
                                                type="button"
                                                onClick={() => uploadImage("cover")}
                                                disabled={!!uploadingType}
                                                className="rounded-full bg-[#4A2650] px-4 py-2 text-xs font-semibold text-white hover:bg-[#623468] disabled:opacity-50"
                                            >
                                                {uploadingType === "cover" ? "Uploading..." : "Save cover"}
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => {
                                                cancelImageSelection("profile");
                                                cancelImageSelection("cover");
                                            }}
                                            disabled={!!uploadingType}
                                            className="rounded-full border border-[#D8C8DB] px-4 py-2 text-xs font-semibold text-[#5B3A78] hover:bg-white disabled:opacity-50"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </aside>

                    {/* ---------------- Posts ---------------- */}
                    <section className="min-w-0 pt-2 lg:pt-6">
                        <div className="mb-5 flex items-center justify-between gap-4">
                            <h2 className="font-sans text-[24px] font-bold tracking-tight sm:text-[26px]">
                                Your stories
                            </h2>

                            <span className="shrink-0 rounded-full bg-[#F0E4F5] px-4 py-2 text-[13px] font-semibold text-[#6B3F8A]">
                                {posts.length} {posts.length === 1 ? "story" : "stories"}
                            </span>
                        </div>

                        {editingPost && (
                            <form
                                ref={editPanelRef}
                                onSubmit={updatePost}
                                className="mb-6 w-full overflow-hidden rounded-[22px] border border-[#E3D4EA] bg-white p-5 shadow-[0_6px_20px_rgba(73,39,71,0.06)] sm:p-6"
                            >
                                <div className="mb-4 flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0E4F5] text-[#6B2FA0]">
                                        <Pencil size={18} />
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="font-serif text-xl font-bold">Edit your story</h3>
                                        <p className="mt-0.5 truncate text-xs text-[#746878]">
                                            {editingPost.title || "Untitled article"}
                                        </p>
                                    </div>
                                </div>

                                <textarea
                                    value={editCaption}
                                    onChange={(event) => setEditCaption(event.target.value)}
                                    maxLength={2000}
                                    rows={4}
                                    placeholder="What's on your mind?"
                                    className="w-full resize-y rounded-xl border border-[#E5D9E8] bg-white p-3 text-sm leading-6 outline-none placeholder:text-[#A99AAD] focus:border-[#80518A] sm:p-4"
                                />

                                <div className="mt-2 text-right text-xs text-[#897A8D]">
                                    {editCaption.length}/2000
                                </div>

                                <div className="mt-4 flex flex-wrap gap-3">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="rounded-full bg-[#4A2650] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#623468] disabled:opacity-50"
                                    >
                                        {saving ? "Saving..." : "Save changes"}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={saving}
                                        onClick={() => {
                                            setEditingPost(null);
                                            setEditCaption("");
                                        }}
                                        className="rounded-full border border-[#D8C8DB] px-6 py-2.5 text-sm font-semibold text-[#5B3A78] hover:bg-[#F5ECF8] disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}

                        {posts.length === 0 ? (
                            <div className="rounded-[22px] border border-dashed border-[#DCCBDD] bg-[#FAF0F1] px-4 py-16 text-center">
                                <FileText className="mx-auto text-[#A17AA2]" size={30} />
                                <h3 className="mt-4 font-serif text-2xl text-[#49374D]">
                                    No stories yet
                                </h3>
                                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#897A8D]">
                                    Stories you share with the community will appear here.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => navigate("/")}
                                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#4A2650] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#623468]"
                                >
                                    Explore GreyPost
                                    <ArrowUpRight size={16} />
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                {posts.map((post) => (
                                    <div
                                        key={post._id}
                                        className="flex h-full min-w-0 flex-col gap-2"
                                    >
                                        <div className="min-h-0 flex-1">
                                            <PostCard
                                                postId={post._id}
                                                title={post.title}
                                                category={post.category}
                                                date={post.date}
                                                username={
                                                    post.user?.username ||
                                                    user.username ||
                                                    user.name ||
                                                    "Unknown User"
                                                }
                                                userId={post.user?._id || user._id}
                                                currentUserId={currentUserId}
                                                profilepic={post.user?.profilepic || user.profilepic}
                                                image={getImageUrl(post.image)}
                                                caption={post.content || ""}
                                                likes={post.likes || []}
                                                isFollowing={false}
                                                variant="default"
                                            />
                                        </div>

                                        {/* Edit / delete live under the card so they never cover its buttons */}
                                        <div className="flex items-center justify-end gap-2 px-1">
                                            <button
                                                type="button"
                                                onClick={() => startEdit(post)}
                                                className="flex h-9 items-center gap-1.5 rounded-full border border-[#D8C8DB] bg-white px-4 text-xs font-semibold text-[#5B3A78] transition hover:bg-[#F5ECF8]"
                                            >
                                                <Pencil size={14} />
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => deletePost(post._id)}
                                                disabled={deletingPostId === post._id}
                                                className="flex h-9 items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                            >
                                                {deletingPostId === post._id ? (
                                                    <LoaderCircle size={14} className="animate-spin" />
                                                ) : (
                                                    <Trash2 size={14} />
                                                )}
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}

export default Profile;