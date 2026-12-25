import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Sparkles, X } from "lucide-react";
import AssistantChat from "./AssistantChat";

// Floating "Ask GreyPost" button + chat window, available on every page that has the Navbar.
function AssistantLauncher() {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!open) return;

        function handleEscape(event) {
            if (event.key === "Escape") setOpen(false);
        }

        document.addEventListener("keydown", handleEscape);

        return () => document.removeEventListener("keydown", handleEscape);
    }, [open]);

    return createPortal(
        <>
            {!open && (
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    aria-label="Open GreyPost Assistant"
                    title="Ask GreyPost Assistant"
                    className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#4A2650] text-white shadow-[0_10px_25px_rgba(74,38,80,0.35)] transition hover:scale-105 hover:bg-[#623468]"
                >
                    <Sparkles size={24} />
                </button>
            )}

            {/* stays mounted while closed so the chat is not lost */}
            <section
                role="dialog"
                aria-label="GreyPost Assistant"
                className={`fixed inset-x-3 bottom-3 z-40 h-[min(78vh,580px)] flex-col overflow-hidden rounded-2xl border border-[#EADDE7] bg-[#FFFBF9] shadow-[0_20px_60px_rgba(73,39,71,0.28)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[390px] ${
                    open ? "flex" : "hidden"
                }`}
            >
                <div className="flex items-center justify-between gap-3 bg-[#4A2650] px-4 py-3 text-white">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                            <Sparkles size={16} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold leading-tight">GreyPost Assistant</p>
                            <p className="text-[11px] leading-tight text-white/70">
                                Captions, bios and help
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label="Close assistant"
                        className="rounded-full p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
                    >
                        <X size={18} />
                    </button>
                </div>

                <AssistantChat className="flex-1" />
            </section>
        </>,
        document.body
    );
}

export default AssistantLauncher;