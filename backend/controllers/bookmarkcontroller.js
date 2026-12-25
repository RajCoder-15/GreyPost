const mongoose = require("mongoose");
const userModel = require("../models/user");
const postModel = require("../models/post");
const { attachCommentCounts } = require("../utils/commentCounts");


const toggleBookmark = async (req, res) => {
    try {
        const { postId } = req.params;

        if (!mongoose.isValidObjectId(postId)) {
            return res.status(400).json({ message: "Invalid story id" });
        }

        const user = await userModel
            .findById(req.user.userid)
            .select("bookmarks");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const alreadySaved = user.bookmarks.some(
            id => String(id) === String(postId)
        );

        if (alreadySaved) {
            await userModel.updateOne(
                { _id: user._id },
                { $pull: { bookmarks: postId } }
            );
        } else {
            const postExists = await postModel.exists({ _id: postId });

            if (!postExists) {
                return res.status(404).json({ message: "Story not found" });
            }

            await userModel.updateOne(
                { _id: user._id },
                { $addToSet: { bookmarks: postId } }
            );
        }

        return res.status(200).json({ bookmarked: !alreadySaved });
    } catch (error) {
        console.error("Toggle bookmark error:", error);

        return res.status(500).json({ message: "Failed to update saved stories" });
    }
};


const getBookmarks = async (req, res) => {
    try {
        const currentUser = await userModel
            .findById(req.user.userid)
            .select("bookmarks following");

        if (!currentUser) {
            return res.status(404).json({ message: "User not found" });
        }

        const posts = await postModel
            .find({ _id: { $in: currentUser.bookmarks } })
            .populate("user", "username name profilepic");

        const savedOrder = new Map(
            currentUser.bookmarks.map((id, index) => [String(id), index])
        );

        posts.sort(
            (a, b) => savedOrder.get(String(b._id)) - savedOrder.get(String(a._id))
        );

        const postsWithCounts = await attachCommentCounts(posts);

        return res.status(200).json({
            posts: postsWithCounts,
            currentUserId: currentUser._id,
            following: currentUser.following
        });
    } catch (error) {
        console.error("Get bookmarks error:", error);

        return res.status(500).json({ message: "Failed to load saved stories" });
    }
};

module.exports = { toggleBookmark, getBookmarks };