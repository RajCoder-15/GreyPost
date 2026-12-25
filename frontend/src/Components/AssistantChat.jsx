import { useEffect, useRef, useState } from "react";
import {
    Sparkles,
    Send,
    ImagePlus,
    X,
    Copy,
    Check,
    LoaderCircle,
    RotateCcw,
    Image as ImageIcon
} from "lucide-react";
import { API_URL } from "../api";

const WELCOME = {
    id: "welcome",
    role: "assistant",
    text:
        "Hi! I'm the GreyPost Assistant. Tell me your idea or attach a photo and I'll write a caption, title or bio for you. I can also show you how to use GreyPost.",
    suggestions: [],
    kind: "help"
};

const QUICK_PROMPTS = [
    { label: "Caption for my photo", text: "Write a caption for this photo", pickPhoto: true },
    { label: "Write my bio", text: "Help me write a short bio. A bit about me: " },
    { label: "How do I post a story?", text: "How do I post a story?", send: true },
    { label: "How do I follow someone?", text: "How do I follow someone?", send: true }
];

let idCounter = 0;
const nextId = () => `m${Date.now()}-${idCounter++}`;

// Shrinks photos in the browser before upload: faster, cheaper and under the size limit.
async function compressImage(file, maxSide = 1280, quality = 0.82) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    context.fillStyle = "#FFFFFF";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    const blob = await new Promise(resolve =>
        canvas.toBlob(resolve, "image/jpeg", quality)
    );

    if (!blob) throw new Error("Could not read this image.");

    return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
    }
}

function AssistantChat({ onUseSuggestion, coverImage = null, className = "" }) {
    const [messages, setMessages] = useState([WELCOME]);
    const [input, setInput] = useState("");
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [copiedKey, setCopiedKey] = useState("");
    const [usedKey, setUsedKey] = useState("");

    const listRef = useRef(null);
    const fileInputRef = useRef(null);
    const inputRef = useRef(null);
    const thumbnailUrls = useRef([]);

    // preview of the photo that is waiting to be sent
    useEffect(() => {
        if (!file) {
            setPreview("");
            return;
        }

        const url = URL.createObjectURL(file);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [file]);

    // thumbnails inside sent messages live until the chat closes
    useEffect(() => {
        const urls = thumbnailUrls.current;

        return () => urls.forEach(url => URL.revokeObjectURL(url));
    }, []);

    useEffect(() => {
        const list = listRef.current;

        if (list) list.scrollTop = list.scrollHeight;
    }, [messages, loading]);

    function resizeInput() {
        const element = inputRef.current;

        if (!element) return;

        element.style.height = "auto";
        element.style.height = `${Math.min(element.scrollHeight, 112)}px`;
    }

    function handleFileChange(event) {
        const chosen = event.target.files?.[0];

        event.target.value = "";

        if (!chosen) return;

        if (!chosen.type.startsWith("image/")) {
            setError("Please choose an image file.");
            return;
        }

        if (chosen.size > 15 * 1024 * 1024) {
            setError("That photo is too large. Please choose one under 15 MB.");
            return;
        }

        setError("");
        setFile(chosen);
        inputRef.current?.focus();
    }

    function handleQuickPrompt(prompt) {
        if (prompt.send) {
            send(prompt.text);
            return;
        }

        setInput(prompt.text);

        if (prompt.pickPhoto) {
            fileInputRef.current?.click();
        }

        setTimeout(() => {
            resizeInput();
            inputRef.current?.focus();
        }, 0);
    }

    function clearChat() {
        if (loading) return;

        setMessages([WELCOME]);
        setInput("");
        setFile(null);
        setError("");

        if (inputRef.current) inputRef.current.style.height = "auto";
    }

    async function send(textOverride) {
        const text = (typeof textOverride === "string" ? textOverride : input).trim();

        if ((!text && !file) || loading) return;

        setError("");
        setLoading(true);

        // what we tell the server about the earlier conversation
        const history = messages
            .filter(item => item.id !== "welcome" && !item.isError)
            .slice(-6)
            .map(item => ({
                role: item.role,
                text:
                    item.role === "assistant"
                        ? [item.text, ...(item.suggestions || [])].filter(Boolean).join("\n")
                        : item.text || "(sent a photo)"
            }));

        let thumbnail = "";

        if (file) {
            thumbnail = URL.createObjectURL(file);
            thumbnailUrls.current.push(thumbnail);
        }

        const pendingFile = file;

        setMessages(previous => [
            ...previous,
            { id: nextId(), role: "user", text, image: thumbnail }
        ]);
        setInput("");
        setFile(null);

        if (inputRef.current) inputRef.current.style.height = "auto";

        try {
            const form = new FormData();
            form.append("message", text);
            form.append("history", JSON.stringify(history));

            if (pendingFile) {
                form.append("image", await compressImage(pendingFile));
            }

            const response = await fetch(`${API_URL}/assistant/chat`, {
                method: "POST",
                credentials: "include",
                body: form
            });

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                throw new Error("Please log in again to use the assistant.");
            }

            if (!response.ok) {
                throw new Error(data.message || "The assistant could not answer. Please try again.");
            }

            setMessages(previous => [
                ...previous,
                {
                    id: nextId(),
                    role: "assistant",
                    text: data.reply || "",
                    suggestions: data.suggestions || [],
                    kind: data.kind,
                    category: data.category
                }
            ]);
        } catch (err) {
            setMessages(previous => [
                ...previous,
                {
                    id: nextId(),
                    role: "assistant",
                    isError: true,
                    text: err.message || "Something went wrong. Please try again.",
                    suggestions: []
                }
            ]);
        } finally {
            setLoading(false);
        }
    }

    async function handleCopy(text, key) {
        await copyToClipboard(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(current => (current === key ? "" : current)), 1500);
    }

    function handleUse(message, text, key) {
        onUseSuggestion?.({ text, kind: message.kind, category: message.category });
        setUsedKey(key);
        setTimeout(() => setUsedKey(current => (current === key ? "" : current)), 2000);
    }

    function handleKeyDown(event) {
        if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            send();
        }
    }

    const onlyWelcome = messages.length === 1;
    const canUse = kind => Boolean(onUseSuggestion) && (kind === "caption" || kind === "title");

    return (
        <div className={`flex h-full min-h-0 flex-col bg-[#FFFBF9] text-[#241B2B] ${className}`}>
            <div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {messages.map(message => (
                    <div
                        key={message.id}
                        className={message.role === "user" ? "flex justify-end" : "flex justify-start"}
                    >
                        {message.role === "user" ? (
                            <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[#4A2650] px-3.5 py-2.5 text-sm text-white">
                                {message.image && (
                                    <img
                                        src={message.image}
                                        alt="Photo you sent"
                                        className="mb-2 max-h-40 rounded-lg object-cover"
                                    />
                                )}
                                {message.text && (
                                    <p className="whitespace-pre-wrap break-words">{message.text}</p>
                                )}
                            </div>
                        ) : (
                            <div className="w-full max-w-[94%]">
                                <div
                                    className={`rounded-2xl rounded-bl-md border px-3.5 py-2.5 text-sm leading-6 ${
                                        message.isError
                                            ? "border-red-200 bg-red-50 text-red-700"
                                            : "border-[#EADDE7] bg-white"
                                    }`}
                                >
                                    {message.text && (
                                        <p className="whitespace-pre-wrap break-words">{message.text}</p>
                                    )}

                                    {message.suggestions?.length > 0 && (
                                        <div className="mt-2 space-y-2">
                                            {message.suggestions.map((suggestion, index) => {
                                                const key = `${message.id}-${index}`;

                                                return (
                                                    <div
                                                        key={key}
                                                        className="rounded-xl border border-[#E5D9E8] bg-[#F8F1FA] p-3"
                                                    >
                                                        <p className="whitespace-pre-wrap break-words text-[14px] leading-6">
                                                            {suggestion}
                                                        </p>

                                                        <div className="mt-2 flex flex-wrap gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleCopy(suggestion, key)}
                                                                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C8DB] bg-white px-3 py-1 text-xs font-semibold text-[#5B3A78] transition hover:bg-[#F5ECF8]"
                                                            >
                                                                {copiedKey === key ? (
                                                                    <Check size={13} />
                                                                ) : (
                                                                    <Copy size={13} />
                                                                )}
                                                                {copiedKey === key ? "Copied" : "Copy"}
                                                            </button>

                                                            {canUse(message.kind) && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleUse(message, suggestion, key)}
                                                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#4A2650] px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#623468]"
                                                                >
                                                                    {usedKey === key ? (
                                                                        <Check size={13} />
                                                                    ) : (
                                                                        <Sparkles size={13} />
                                                                    )}
                                                                    {usedKey === key
                                                                        ? "Added"
                                                                        : message.kind === "title"
                                                                            ? "Use as title"
                                                                            : "Use as caption"}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}

                                            {message.category && (
                                                <p className="text-xs text-[#746878]">
                                                    Suggested category: <strong>{message.category}</strong>
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {loading && (
                    <div className="flex justify-start">
                        <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-[#EADDE7] bg-white px-3.5 py-2.5 text-sm text-[#746878]">
                            <LoaderCircle size={15} className="animate-spin text-[#6B2FA0]" />
                            Thinking...
                        </div>
                    </div>
                )}

                {onlyWelcome && !loading && (
                    <div className="flex flex-wrap gap-2 pt-1">
                        {QUICK_PROMPTS.map(prompt => (
                            <button
                                key={prompt.label}
                                type="button"
                                onClick={() => handleQuickPrompt(prompt)}
                                className="rounded-full border border-[#D8C8DB] bg-white px-3 py-1.5 text-xs font-semibold text-[#5B3A78] transition hover:bg-[#F5ECF8]"
                            >
                                {prompt.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="border-t border-[#EADDE7] bg-white px-3 pb-3 pt-2.5">
                {error && (
                    <p role="alert" className="mb-2 text-xs text-red-600">
                        {error}
                    </p>
                )}

                {(preview || (coverImage && !file)) && (
                    <div className="mb-2 flex items-center gap-2">
                        {preview ? (
                            <div className="relative">
                                <img
                                    src={preview}
                                    alt="Photo to send"
                                    className="h-14 w-14 rounded-lg border border-[#E5D9E8] object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() => setFile(null)}
                                    aria-label="Remove photo"
                                    className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#4A2650] text-white"
                                >
                                    <X size={12} />
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setFile(coverImage)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C8DB] bg-white px-3 py-1.5 text-xs font-semibold text-[#5B3A78] transition hover:bg-[#F5ECF8]"
                            >
                                <ImageIcon size={13} />
                                Use my cover image
                            </button>
                        )}
                    </div>
                )}

                <div className="flex items-end gap-2">
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={loading}
                        aria-label="Attach a photo"
                        title="Attach a photo"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#5B3A78] transition hover:bg-[#F0E5F1] disabled:opacity-50"
                    >
                        <ImagePlus size={20} />
                    </button>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                    />

                    <textarea
                        ref={inputRef}
                        value={input}
                        onChange={event => {
                            setInput(event.target.value);
                            resizeInput();
                        }}
                        onKeyDown={handleKeyDown}
                        rows={1}
                        maxLength={1000}
                        placeholder="Your idea or question..."
                        aria-label="Message the GreyPost Assistant"
                        style={{ backgroundColor: "#FFFFFF", color: "#211A29" }}
                        className="max-h-28 min-h-[40px] min-w-0 flex-1 resize-none rounded-2xl border border-[#E5D9E8] px-3.5 py-2.5 text-sm leading-5 outline-none placeholder:text-[#8A7D8E] focus:border-[#6B2FA0]"
                    />

                    <button
                        type="button"
                        onClick={() => send()}
                        disabled={loading || (!input.trim() && !file)}
                        aria-label="Send message"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4A2650] text-white transition hover:bg-[#623468] disabled:opacity-40"
                    >
                        {loading ? (
                            <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                            <Send size={17} />
                        )}
                    </button>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2 px-1">
                    <p className="text-[11px] leading-4 text-[#8A7D8E]">
                        AI can make mistakes. Your messages and photos are processed by
                        Google Gemini, so don&apos;t share private information.
                    </p>

                    {messages.length > 1 && (
                        <button
                            type="button"
                            onClick={clearChat}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6B2FA0] hover:underline"
                        >
                            <RotateCcw size={11} />
                            New chat
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AssistantChat;