const express = require("express");
const router = express.Router();

const isLoggedIn = require("../middleware/authmiddleware");
const { toggleBookmark, getBookmarks } = require("../controllers/bookmarkcontroller");

router.get("/", isLoggedIn, getBookmarks);
router.post("/:postId", isLoggedIn, toggleBookmark);

module.exports = router;