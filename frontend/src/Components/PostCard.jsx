import { API_URL } from "../api";
import { useEffect, useState } from "react";
import {
  Heart,
  Bookmark,
  MessageCircle,
  UserPlus,
  UserCheck,
  Crown,
  Send,
  Trash2,
  Pencil,
  LoaderCircle,
  UserRound,
  BookOpen,
  X
} from "lucide-react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";

function PostCard({
  postId,
  title,
  category,
  date,
  username,
  userId,
  currentUserId,
  profilepic,
  image,
  caption,
  likes: initialLikes = [],
  commentsCount: initialCommentsCount = 0,
  bookmarked: initialBookmarked = false,
  onBookmarkChange,
  isFollowing: initialFollowing,
  variant = "default",
  onEdit,
  onDelete,
  deleting = false
}) {
  const navigate = useNavigate();

  const [liked, setLiked] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);
  const [likesCount, setLikesCount] = useState(initialLikes.length);
  const [following, setFollowing] = useState(initialFollowing);
  const [commentsCount, setCommentsCount] = useState(initialCommentsCount);
  const [saved, setSaved] = useState(initialBookmarked);
  const [savingBookmark, setSavingBookmark] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState(null);
  const [commentError, setCommentError] = useState("");

  useEffect(() => {
    setLiked(
      initialLikes.some(
        item => String(item?._id || item) === String(currentUserId)
      )
    );
    setLikesCount(initialLikes.length);
  }, [initialLikes, currentUserId]);

  useEffect(() => {
    setFollowing(initialFollowing);
  }, [initialFollowing]);
  
  useEffect(() => {
    setSaved(initialBookmarked);
  }, [initialBookmarked]);

  // keep the comment count in sync when the feed is refreshed
  useEffect(() => {
    setCommentsCount(initialCommentsCount);
  }, [initialCommentsCount]);

  // if the image link is broken (old uploads), show the placeholder instead
  useEffect(() => {
    setImageFailed(false);
  }, [image]);

  const hasImage = Boolean(image) && !imageFailed;

  function getImageUrl(path) {
    if (!path || path === "default.webp") return "";
    if (path.startsWith("http")) return path;

    return `${API_URL}/${path.replace(/^\/+/, "")}`;
  }

  function openProfile(name) {
    if (name) {
      navigate(`/profile/${encodeURIComponent(name)}`);
    }
  }

  async function toggleFollow() {
    if (!userId) return;

    const endpoint = following ? "unfollow" : "follow";

    try {
      const response = await fetch(
        `${API_URL}/${endpoint}/${userId}`,
        { credentials: "include" }
      );

      if (!response.ok) {
        throw new Error("Unable to update follow status");
      }

      setFollowing(previous => !previous);
    } catch (error) {
      console.error(error);
    }
  }

  async function toggleLike() {
    if (likeLoading) return;

    setLikeLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/like/${postId}`,
        { credentials: "include" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update like");
      }

      setLiked(Boolean(data.liked));

      if (Array.isArray(data.likes)) {
        setLikesCount(data.likes.length);
      } else {
        setLikesCount(previous =>
          Math.max(0, previous + (data.liked ? 1 : -1))
        );
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLikeLoading(false);
    }
  }

  async function toggleBookmark() {
    if (savingBookmark) return;

    const nextValue = !saved;

    setSaved(nextValue);
    setSavingBookmark(true);

    try {
      const response = await fetch(
        `${API_URL}/bookmarks/${postId}`,
        { method: "POST", credentials: "include" }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Unable to save story");
      }

      setSaved(Boolean(data.bookmarked));
      onBookmarkChange?.(postId, Boolean(data.bookmarked));
    } catch (error) {
      console.error(error);
      setSaved(!nextValue);
    } finally {
      setSavingBookmark(false);
    }
  }

  async function fetchComments() {
    setCommentsLoading(true);
    setCommentError("");

    try {
      const response = await fetch(
        `${API_URL}/comments/${postId}`,
        { credentials: "include" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load comments");
      }

      const loadedComments = data.comments || [];
      setComments(loadedComments);
      setCommentsCount(loadedComments.length);
    } catch (error) {
      setCommentError(error.message || "Unable to load comments");
    } finally {
      setCommentsLoading(false);
    }
  }

  async function toggleComments() {
    if (showComments) {
      setShowComments(false);
      return;
    }

    setShowComments(true);
    await fetchComments();
  }

  async function handleCommentSubmit(event) {
    event.preventDefault();

    const content = commentText.trim();

    if (!content || commentSubmitting) return;

    setCommentSubmitting(true);
    setCommentError("");

    try {
      const response = await fetch(
        `${API_URL}/comments/${postId}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ content })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add comment");
      }

      setCommentText("");

      if (data.comment) {
        setComments(previous => [data.comment, ...previous]);
        setCommentsCount(previous => previous + 1);
      } else {
        await fetchComments();
      }
    } catch (error) {
      setCommentError(error.message || "Unable to add comment");
    } finally {
      setCommentSubmitting(false);
    }
  }

  async function handleDeleteComment(commentId) {
    if (!window.confirm("Are you sure you want to delete this comment?")) {
      return;
    }

    setDeletingCommentId(commentId);
    setCommentError("");

    try {
      const response = await fetch(
        `${API_URL}/comments/item/${commentId}`,
        {
          method: "DELETE",
          credentials: "include"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete comment");
      }

      setComments(previous =>
        previous.filter(comment => comment._id !== commentId)
      );
      setCommentsCount(previous => Math.max(0, previous - 1));
    } catch (error) {
      setCommentError(error.message || "Unable to delete comment");
    } finally {
      setDeletingCommentId(null);
    }
  }



  const dark = variant === "featured" || variant === "personal";
  const authorImage = getImageUrl(profilepic);

  const baseCard =
    "relative flex h-full min-h-[230px] min-w-0 flex-col overflow-hidden rounded-[22px] shadow-[0_6px_20px_rgba(73,39,71,0.06)]";

  const themes = {
    featured: "bg-[#5D3169] text-white xl:overflow-visible xl:bg-transparent xl:shadow-none",
    technology:
      "border border-[#F3E3DF] bg-gradient-to-br from-[#FCEFEC] to-[#FFF5F1] text-[#241B2B]",
    productivity:
      "border border-[#EBE0DB] bg-gradient-to-b from-[#F7F1EC] to-[#FAF1EE] text-[#241B2B]",
    lifestyle:
      "border border-[#E3D4EA] bg-gradient-to-br from-[#F1E6F4] to-[#E8DBEE] text-[#241B2B]",

    developer:
      "border border-[#F3E0D1] bg-gradient-to-b from-[#FDF0E5] to-[#FBEADD] text-[#241B2B] xl:shadow-[0_0_0_12px_#FFF8F5]",
    personal:
      "bg-[linear-gradient(155deg,#765599_0%,#6A4789_45%,#55336F_100%)] text-white",
    default: "border border-[#EFE5E8] bg-white text-[#241B2B]"
  };

  const pillStyles = {
    featured: "bg-[#E8A56A]/20 text-[#F2B277]",
    technology: "bg-[#E6D8F2] text-[#5B3A78]",
    productivity: "bg-[#DCE5C6] text-[#4E5F33]",
    lifestyle: "bg-[#DCC9EC] text-[#5B3A78]",
    developer: "bg-[#F6E1D0] text-[#7A4A33]",
    personal: "bg-[#F8EBDD] text-[#4D3052]",
    default: "bg-[#E9D9EA] text-[#57345F]"
  };

  const titleClamp =
    variant === "featured"
      ? "line-clamp-4"
      : ["technology", "productivity", "developer", "personal"].includes(variant)
        ? "line-clamp-2"
        : "line-clamp-3";

  const titleSizes = {
    featured: "text-[28px] leading-[1.1] sm:text-[32px] xl:text-[34px]",
    technology: "text-[24px] leading-[1.15] xl:text-[27px]",
    productivity: "text-[22px] leading-[1.18] xl:text-[24px]",
    developer: "text-[24px] leading-[1.15] xl:text-[27px]",
    lifestyle: "text-[22px] leading-[1.17] xl:text-[25px]",
    personal: "text-[25px] leading-[1.15] xl:text-[28px]",
    default: "text-[22px] leading-[1.15]"
  };

  const primaryText = dark ? "text-white" : "text-[#241B2B]";
  const secondaryText = dark ? "text-white/75" : "text-[#7D7081]";

  const readingTime = Math.max(
    1,
    Math.ceil(
      (caption?.trim().split(/\s+/).filter(Boolean).length || 0) / 200
    )
  );


  const categoryPill = (
    <span
        className={`inline-flex w-fit max-w-full rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide ${
            pillStyles[variant] || pillStyles.default
        }`}
    >
        <span className="truncate">{category || "Personal"}</span>
    </span>
  );

  const titleElement = (
    <h2
      className={`${titleClamp} break-words font-serif font-bold tracking-tight [overflow-wrap:anywhere] ${primaryText} ${
        titleSizes[variant] || titleSizes.default
      }`}
    >
      {title || "Untitled article"}
    </h2>
  );

  const captionElement = caption ? (
    <p
      className={`whitespace-pre-wrap break-words text-[14px] leading-[1.5] ${secondaryText} ${
        variant === "featured" ? "line-clamp-3" : "line-clamp-2"
      }`}
    >
      {caption}
    </p>
  ) : null;

  const author = (
    <div className="flex min-w-0 items-center gap-2.5">
      <button
        type="button"
        onClick={() => openProfile(username)}
        className={`flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full ${
          dark ? "bg-white/20" : "bg-[#E8DDE9]"
        }`}
      >
        {authorImage ? (
          <img
            src={authorImage}
            alt={username}
            className="h-full w-full object-cover"
          />
        ) : (
          <UserRound
            size={16}
            className={dark ? "text-white" : "text-[#5E4A63]"}
          />
        )}
      </button>

      <div className="min-w-0 truncate">
        <button
          type="button"
          onClick={() => openProfile(username)}
          className={`text-[13px] font-medium ${primaryText}`}
        >
          {username}
        </button>

        <span className={`text-xs ${secondaryText}`}>
          {" · "}
          {readingTime} min read
        </span>
      </div>
    </div>
  );

  const canFollow = userId && String(userId) !== String(currentUserId);

  const iconButton = `flex h-8 items-center justify-center gap-1 rounded-full px-1.5 text-xs transition ${
    dark ? "text-white/85 hover:bg-white/10" : "text-[#3A2D3F] hover:bg-black/5"
  }`;

  function actions() {
    return (
      <div className="flex shrink-0 items-center">
        {(onEdit || onDelete) && (
          <>
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                aria-label="Edit story"
                title="Edit"
                className={iconButton}
              >
                <Pencil size={16} />
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                disabled={deleting}
                aria-label="Delete story"
                title="Delete"
                className={`${iconButton} hover:!text-red-600 disabled:opacity-50`}
              >
                {deleting ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
              </button>
            )}

            <span
              aria-hidden="true"
              className={`mx-1.5 h-4 w-px ${
                dark ? "bg-white/25" : "bg-black/10"
              }`}
            />
          </>
        )}

        <button
          type="button"
          onClick={toggleLike}
          disabled={likeLoading}
          aria-label="Like"
          className={`${iconButton} ${liked ? "!text-[#E0607F]" : ""}`}
        >
          {likeLoading ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Heart size={17} fill={liked ? "currentColor" : "none"} />
          )}
          {likesCount > 0 && <span>{likesCount}</span>}
        </button>

        <button
          type="button"
          onClick={toggleComments}
          aria-label="Comments"
          className={iconButton}
        >
          <MessageCircle size={17} />
          {commentsCount > 0 && <span>{commentsCount}</span>}
        </button>

        {canFollow && (
          <button
            type="button"
            onClick={toggleFollow}
            aria-label={following ? "Unfollow author" : "Follow author"}
            title={following ? "Following" : "Follow"}
            className={iconButton}
          >
        {following ? <UserCheck size={17} /> : <UserPlus size={17} />}
          </button>
        )}

        <button
          type="button"
          onClick={toggleBookmark}
          disabled={savingBookmark}
          aria-label={saved ? "Remove from saved stories" : "Save story"}
          aria-pressed={saved}
          title={saved ? "Saved" : "Save"}
          className={`${iconButton} ${
            saved ? (dark ? "!text-[#F2B277]" : "!text-[#6B2FA0]") : ""
          }`}
        >
          <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
    );
  }

  function footer() {
    return (
      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        {author}
        {actions()}
      </div>
    );
  }

  function fittedImage(alt) {
    return (
      <>
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl"
        />
        <img
          src={image}
          alt={alt || title || "Post image"}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="relative h-full w-full object-contain"
        />
      </>
    );
  }

  function photo(className = "", alt) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[#EADCE8] ${className}`}
      >
        {hasImage ? (
          fittedImage(alt)
        ) : (
          <BookOpen size={30} className="text-[#A18AA4]" />
        )}
      </div>
    );
  }

  return (
    <>
      <article
        className={`${baseCard} ${themes[variant] || themes.default}`}
      >

        {variant === "featured" && (
          <>

            <div className="pointer-events-none absolute left-0 top-0 hidden h-[280px] w-full overflow-hidden rounded-[22px] bg-[#5D3169] xl:block">
              <div className="absolute inset-y-0 right-0 w-[46%] overflow-hidden bg-[#76517C] [clip-path:polygon(19%_0,100%_0,100%_100%,0_100%)]">
                {hasImage ? (
                  fittedImage(title || "Featured story")
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <BookOpen size={38} className="text-white/40" />
                  </div>
                )}
              </div>
            </div>

            <div className="pointer-events-none absolute bottom-0 left-0 top-0 hidden w-[57%] rounded-[22px] bg-[#5D3169] xl:block" />


            {photo("h-44 w-full shrink-0 xl:hidden", title)}

            <div className="relative z-10 flex flex-1 flex-col p-6 xl:w-[57%] xl:p-7">
              {categoryPill}

              <div className="mt-5">{titleElement}</div>
              <div className="mt-3 max-w-[330px]">{captionElement}</div>

              {footer()}
            </div>
          </>
        )}


        {variant === "technology" && (
          <div className={`flex flex-1 flex-col ${hasImage ? "p-5" : "p-6"}`}>
            {categoryPill}
            {hasImage && photo("mt-2.5 h-[84px] w-full shrink-0 rounded-xl", title)}
            <div className="mt-3">{titleElement}</div>
            {!hasImage && <div className="mt-3">{captionElement}</div>}
            {footer()}
          </div>
        )}


        {variant === "productivity" && (
          <div className="flex flex-1 flex-col pb-5">
            <div className="px-6 pt-4">{categoryPill}</div>

            {photo("mx-3.5 mt-3 h-[140px] shrink-0 rounded-xl", title)}

            <div className="mt-4 px-6">
              {titleElement}
              <div className="mt-2">{captionElement}</div>
            </div>

            <div className="mt-auto px-6">{footer()}</div>
          </div>
        )}


        {variant === "developer" && (
          <div className="flex flex-1 flex-col pb-5">
            {photo("h-[170px] w-full shrink-0", title)}

            <div className="px-6 pt-4">
              {categoryPill}
              <div className="mt-3">{titleElement}</div>
              <div className="mt-2">{captionElement}</div>
            </div>

            <div className="mt-auto px-6">{footer()}</div>
          </div>
        )}


        {variant === "lifestyle" && (
          <div className="flex flex-1 flex-col p-6">
            {hasImage ? (
              <div className="absolute right-5 top-5 h-[124px] w-[124px]">
                {photo("h-full w-full rounded-xl", title)}
              </div>
            ) : (
              <div className="pointer-events-none absolute -top-1 right-0 w-[96px] opacity-80">
                <svg viewBox="0 0 100 120" fill="none">
                  <path
                    d="M12 110C37 78 54 48 85 8"
                    stroke="#7F9066"
                    strokeWidth="1.5"
                  />
                  <g fill="#9DB07F" stroke="#7F9066" strokeWidth="1">
                    <path d="M28 89C8 82 1 68 7 55C25 59 34 73 28 89Z" />
                    <path d="M43 69C37 51 44 37 59 31C67 48 59 62 43 69Z" />
                    <path d="M60 45C43 33 42 18 52 8C68 18 72 34 60 45Z" />
                    <path d="M35 82C35 64 46 53 62 53C62 70 51 82 35 82Z" />
                    <path d="M72 30C64 20 66 10 74 3C84 11 83 22 72 30Z" />
                  </g>
                </svg>
              </div>
            )}

            {categoryPill}

            <div className={`relative z-10 mt-4 ${hasImage ? "pr-[140px]" : "pr-14"}`}>
              {titleElement}
            </div>
            <div className={`relative z-10 mt-2 ${hasImage ? "pr-[140px]" : ""}`}>
              {captionElement}
            </div>

            {footer()}
          </div>
        )}


        {variant === "personal" && (
          <>

            <div className="pointer-events-none absolute -bottom-10 -right-8 h-28 w-72 rounded-full bg-[#3F2354]/50 blur-2xl" />
            <div className="pointer-events-none absolute bottom-6 right-28 h-14 w-44 rounded-full bg-[#B79ACB]/20 blur-xl" />


            {hasImage ? (
              <div className="absolute bottom-[84px] right-5 top-5 w-[220px]">
                {photo("h-full w-full rounded-xl", title)}
              </div>
            ) : (
              <div className="pointer-events-none absolute right-10 top-6 h-14 w-14 rotate-[15deg] rounded-full shadow-[inset_-13px_7px_0_0_#F3D9A8]" />
            )}

            <div className="relative z-10 flex flex-1 flex-col p-6">
              {categoryPill}

              <div className={`mt-4 ${hasImage ? "max-w-[290px]" : "max-w-[430px]"}`}>
                {titleElement}
              </div>
              <div className={`mt-2 ${hasImage ? "max-w-[290px]" : "max-w-[430px]"}`}>
                {captionElement}
              </div>

              {footer()}
            </div>
          </>
        )}


        {variant === "default" && (
          <div className="flex flex-1 flex-col">
            {hasImage && photo("aspect-[16/10] w-full shrink-0", title)}

            <div className="flex flex-1 flex-col p-6">
              {categoryPill}
              <div className="mt-3">{titleElement}</div>
              <div className="mt-2">{captionElement}</div>
              {footer()}
            </div>
          </div>
        )}
      </article>


      {showComments && createPortal(
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#211A29]/45 p-4"
          onClick={() => setShowComments(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Post comments"
            className="max-h-[80vh] w-full max-w-[520px] overflow-y-auto rounded-2xl border border-[#E8DCE8] bg-white p-5 text-[#302536] shadow-2xl"
            onClick={event => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#49374D]">
                Comments
              </h3>

              <button
                type="button"
                onClick={() => setShowComments(false)}
                aria-label="Close comments"
                className="rounded-full p-2 text-[#817482] hover:bg-[#F5EDF5]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCommentSubmit} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={event => setCommentText(event.target.value)}
                placeholder="Write a comment..."
                maxLength={1000}
                className="min-w-0 flex-1 rounded-xl border border-[#E5D9E8] px-3 py-2.5 text-sm outline-none focus:border-[#80518A]"
              />

              <button
                type="submit"
                disabled={!commentText.trim() || commentSubmitting}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#593568] text-white disabled:opacity-40"
              >
                {commentSubmitting ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Send size={16} />
                )}
              </button>
            </form>

            {commentError && (
              <p role="alert" className="mt-3 text-xs text-red-600">
                {commentError}
              </p>
            )}

            {commentsLoading ? (
              <div className="mt-5 flex items-center gap-2 text-sm text-[#817482]">
                <LoaderCircle size={16} className="animate-spin" />
                Loading comments...
              </div>
            ) : comments.length === 0 ? (
              !commentError && (
                <p className="mt-5 text-sm text-[#817482]">
                  No comments yet. Be the first!
                </p>
              )
            ) : (
              <div className="mt-4 space-y-3">
                {comments.map(comment => {
                  const commentUser = comment.user;
                  const commentUserId = commentUser?._id || commentUser;
                  const isCommentAuthor =
                    String(commentUserId) === String(currentUserId);

                  const commentUsername =
                    commentUser?.username || commentUser?.name || "User";

                  const commentImage = getImageUrl(
                    commentUser?.profilepic
                  );

                  return (
                    <div
                      key={comment._id}
                      className="flex items-start gap-3 border-b border-[#F0E8F0] pb-3 last:border-0"
                    >
                      <button
                        type="button"
                        onClick={() => openProfile(commentUsername)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#EAE0F4]"
                      >
                        {commentImage ? (
                          <img
                            src={commentImage}
                            alt={commentUsername}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserRound
                            size={15}
                            className="text-[#806D82]"
                          />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => openProfile(commentUsername)}
                          className="text-xs font-bold text-[#593568]"
                        >
                          {commentUsername}
                        </button>

                        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-5 text-[#716575]">
                          {comment.content}
                        </p>

                        <p className="mt-1 text-[10px] text-[#A494A5]">
                          {comment.date
                            ? new Date(comment.date).toLocaleString()
                            : ""}
                        </p>
                      </div>

                      {isCommentAuthor && (
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment._id)}
                          disabled={deletingCommentId === comment._id}
                          aria-label="Delete comment"
                          className="shrink-0 text-[#A494A5] hover:text-red-600"
                        >
                          {deletingCommentId === comment._id ? (
                            <LoaderCircle
                              size={15}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={15} />
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
        ,
        document.body
      )}
    </>
  );
}

export default PostCard;