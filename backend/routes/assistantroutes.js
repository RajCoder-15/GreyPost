const express = require("express");
const router = express.Router();

const isLoggedIn = require("../middleware/authmiddleware");
const upload = require("../middleware/uploadmiddleware");
const assistantRateLimit = require("../utils/assistantRateLimit");
const { chat } = require("../controllers/assistantcontroller");

// Turns upload problems (too big, not an image) into clean JSON errors
function handleUpload(req, res, next) {
    upload.single("image")(req, res, error => {
        if (error) {
            return res.status(400).json({
                message:
                    error.code === "LIMIT_FILE_SIZE"
                        ? "That image is too large (maximum 5 MB)."
                        : error.message || "Image upload failed."
            });
        }

        next();
    });
}

router.post("/chat", isLoggedIn, assistantRateLimit, handleUpload, chat);

module.exports = router;