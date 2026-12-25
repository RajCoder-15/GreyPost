const {
    askAssistant,
    AssistantError,
    ALLOWED_IMAGE_TYPES
} = require("../utils/assistant");

const MAX_MESSAGE_LENGTH = 1000;

// POST /assistant/chat  (multipart: message, history (JSON), image (optional))
const chat = async (req, res) => {
    try {
        const message = String(req.body.message || "").trim();
        const image = req.file || null;

        if (!message && !image) {
            return res.status(400).json({
                message: "Type a message or attach a photo."
            });
        }

        if (message.length > MAX_MESSAGE_LENGTH) {
            return res.status(400).json({
                message: `Please keep your message under ${MAX_MESSAGE_LENGTH} characters.`
            });
        }

        if (image && !ALLOWED_IMAGE_TYPES.includes(image.mimetype)) {
            return res.status(400).json({
                message: "Please use a JPG, PNG, WEBP or GIF image."
            });
        }

        let history = [];

        try {
            history = JSON.parse(req.body.history || "[]");
        } catch {
            history = [];
        }

        const result = await askAssistant({ message, history, image });

        return res.status(200).json(result);
    } catch (error) {
        if (error instanceof AssistantError) {
            return res.status(error.status).json({ message: error.message });
        }

        console.error("Assistant error:", error);

        return res.status(500).json({
            message: "Something went wrong. Please try again."
        });
    }
};

module.exports = { chat };