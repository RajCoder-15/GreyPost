const commentModel = require("../models/comment");

// Adds a `commentsCount` number to every post in the list.
// Works with mongoose documents and plain objects.
async function attachCommentCounts(posts = []) {
    const plainPosts = posts
        .filter(Boolean)
        .map(post => (typeof post.toObject === "function" ? post.toObject() : { ...post }));

    if (plainPosts.length === 0) return plainPosts;

    const counts = await commentModel.aggregate([
        { $match: { post: { $in: plainPosts.map(post => post._id) } } },
        { $group: { _id: "$post", count: { $sum: 1 } } }
    ]);

    const countMap = new Map(counts.map(item => [String(item._id), item.count]));

    return plainPosts.map(post => ({
        ...post,
        commentsCount: countMap.get(String(post._id)) || 0
    }));
}

module.exports = { attachCommentCounts };