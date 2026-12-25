import { API_URL } from "../api";
import AssistantChat from "./AssistantChat";

import { useEffect, useState } from "react";
import {
    X,
    ImagePlus,
    Send,
    LoaderCircle,
    AlertCircle,
    Trash2,
    FileText,
    Sparkles
} from "lucide-react";

const categories = [
    "Technology",
    "Productivity",
    "Lifestyle",
    "Education",
    "Travel",
    "Personal",
    "Other"
];

function CreatePostModal({ onClose, onPostCreated }) {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [category, setCategory] = useState("Personal");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showAssistant, setShowAssistant] = useState(false);

    useEffect(() => {
        if (!preview) return;
        return () => URL.revokeObjectURL(preview);
    }, [preview]);

    useEffect(() => {
        function handleEscape(event) {
            if (event.key === "Escape" && !loading) onClose();
        }

        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
    }, [loading, onClose]);

    function handleImageChange(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be 5 MB or less.");
            event.target.value = "";
            return;
        }

        setError("");
        setImage(file);
        setPreview(URL.createObjectURL(file));
    }

    // called when the user taps "Use as caption" / "Use as title" in the AI helper
    function handleUseSuggestion({ text, kind, category: suggestedCategory }) {
        if (kind === "title") {
            setTitle(text.slice(0, 150));
        } else {
            setContent(text.slice(0, 20000));
        }

        if (suggestedCategory && categories.includes(suggestedCategory)) {
            setCategory(suggestedCategory);
        }

        document
            .getElementById("article-content")
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function removeImage() {
        setImage(null);
        setPreview("");

        const input = document.getElementById("article-image");
        if (input) input.value = "";
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (!title.trim()) {
            setError("Please enter an article title.");
            return;
        }

        if (!content.trim()) {
            setError("Please write some content before publishing.");
            return;
        }

        const formData = new FormData();
        formData.append("title", title.trim());
        formData.append("content", content.trim());
        formData.append("category", category);

        if (image) {
            formData.append("image", image);
        }

        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_URL}/post`, {
                method: "POST",
                credentials: "include",
                body: formData
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || "Failed to publish article.");
            }

            onPostCreated?.(data.post);
            onClose();
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#211A29]/60 p-3 sm:p-6">
            <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#EADDE7] bg-[#FFFBF9] shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#EADDE7] px-6 py-5">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6B2FA0]">
                            GreyPost Journal
                        </p>
                        <h2 className="mt-1 font-serif text-2xl text-[#211A29]">
                            Write an article
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-full p-2 text-[#6F6474] transition hover:bg-[#F0E5F1] hover:text-[#211A29] disabled:opacity-50"
                    >
                        <X size={21} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                    <div className="space-y-5 overflow-y-auto px-6 py-6">
                        <div>
                            <label
                                htmlFor="article-title"
                                className="mb-2 block text-sm font-semibold text-[#3A2D3F]"
                            >
                                Article title
                            </label>

                            <input
                                id="article-title"
                                type="text"
                                value={title}
                                onChange={(event) => setTitle(event.target.value)}
                                maxLength={150}
                                placeholder="Give your story a meaningful title..."
                                className="w-full rounded-lg border border-[#E5D9E8] bg-white px-4 py-3 font-serif text-xl text-[#211A29] outline-none transition placeholder:text-[#A99AAD] focus:border-[#6B2FA0]"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="article-category"
                                className="mb-2 block text-sm font-semibold text-[#3A2D3F]"
                            >
                                Category
                            </label>

                            <select
                                id="article-category"
                                value={category}
                                onChange={(event) => setCategory(event.target.value)}
                                className="w-full rounded-lg border border-[#E5D9E8] bg-white px-4 py-3 text-sm text-[#3A2D3F] outline-none focus:border-[#6B2FA0]"
                            >
                                {categories.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <div className="mb-2 flex items-center justify-between gap-3">
                                <label
                                    htmlFor="article-content"
                                    className="block text-sm font-semibold text-[#3A2D3F]"
                                >
                                    Your story
                                </label>

                                <button
                                    type="button"
                                    onClick={() => setShowAssistant(previous => !previous)}
                                    aria-expanded={showAssistant}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C8DB] bg-white px-3 py-1.5 text-xs font-semibold text-[#5B3A78] transition hover:bg-[#F5ECF8]"
                                >
                                    <Sparkles size={14} />
                                    {showAssistant ? "Hide AI helper" : "Need a caption? Ask AI"}
                                </button>
                            </div>

                            <textarea
                                id="article-content"
                                value={content}
                                onChange={(event) => setContent(event.target.value)}
                                maxLength={20000}
                                rows={12}
                                placeholder="Start writing your thoughts, ideas and experiences..."
                                className="min-h-[280px] w-full resize-y rounded-lg border border-[#E5D9E8] bg-white px-4 py-4 text-[15px] leading-7 text-[#3A2D3F] outline-none transition placeholder:text-[#A99AAD] focus:border-[#6B2FA0]"
                            />

                            <p className="mt-2 text-right text-xs text-[#8A7D8E]">
                                {content.length.toLocaleString()} / 20,000 characters
                            </p>

                            {showAssistant && (
                                <div className="mt-3 h-[430px] overflow-hidden rounded-xl border border-[#E5D9E8]">
                                    <AssistantChat
                                        onUseSuggestion={handleUseSuggestion}
                                        coverImage={image}
                                    />
                                </div>
                            )}
                        </div>

                        <div>
                            <p className="mb-2 block text-sm font-semibold text-[#3A2D3F]">
                                Cover image <span className="font-normal text-[#8A7D8E]">(optional)</span>
                            </p>

                            {preview ? (
                                <div className="relative overflow-hidden rounded-xl border border-[#E5D9E8]">
                                    <img
                                        src={preview}
                                        alt="Article cover preview"
                                        className="max-h-64 w-full object-cover"
                                    />

                                    <button
                                        type="button"
                                        onClick={removeImage}
                                        className="absolute right-3 top-3 flex items-center gap-2 rounded-lg bg-[#211A29]/85 px-3 py-2 text-xs font-medium text-white transition hover:bg-[#211A29]"
                                    >
                                        <Trash2 size={14} />
                                        Remove
                                    </button>
                                </div>
                            ) : (
                                <label
                                    htmlFor="article-image"
                                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#D8C8DB] bg-[#F5ECF8] px-5 py-8 text-center transition hover:border-[#6B2FA0] hover:bg-[#EFE2F4]"
                                >
                                    <ImagePlus size={27} className="mb-3 text-[#6B2FA0]" />
                                    <span className="text-sm font-semibold text-[#3A2D3F]">
                                        Add a cover image
                                    </span>
                                    <span className="mt-1 text-xs text-[#8A7D8E]">
                                        JPG, PNG or WEBP · Maximum 5 MB
                                    </span>
                                </label>
                            )}

                            <input
                                id="article-image"
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="hidden"
                            />
                        </div>

                        {error && (
                            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-[#EADDE7] bg-[#FAF0F1] px-6 py-4">
                        <div className="hidden items-center gap-2 text-xs text-[#8A7D8E] sm:flex">
                            <FileText size={16} />
                            Take your time. Make it worth reading.
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="ml-auto flex items-center gap-2 rounded-lg bg-[#4A2650] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#623468] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? (
                                <>
                                    <LoaderCircle size={17} className="animate-spin" />
                                    Publishing...
                                </>
                            ) : (
                                <>
                                    <Send size={16} />
                                    Publish article
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CreatePostModal;