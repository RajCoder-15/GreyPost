
const mongoose = require("mongoose");



const userSchema = mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },

    name: {
        type: String,
        required: true
    },

    bio: {
        type: String,
        default: "",
        maxlength: 160
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    googleId: {
        type: String,
        unique: true,
        sparse: true
    },

    password: {
        type: String,
        required: false,
        default: null
    },

    resetPasswordOtpHash: {
        type: String,
        default: null
    },

    resetPasswordOtpExpiresAt: {
        type: Date,
        default: null
    },

    resetPasswordOtpAttempts: {
        type: Number,
        default: 0
    },

    resetPasswordOtpLastSentAt: {
        type: Date,
        default: null
    },

    resetPasswordTokenHash: {
        type: String,
        default: null
    },

    resetPasswordTokenExpiresAt: {
        type: Date,
        default: null
    },

    age: {
        type: Number,
        default: null
    },

    profilepic: {
        type: String,
        default: "default.webp"
    },

    coverpic: {
        type: String,
        default: ""
    },

    posts: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "post"
        }
    ],

    followers: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"
        }
    ],

    following: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"
        }
    ],

    bookmarks: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "post"
        }
    ]
});

module.exports = mongoose.model("user", userSchema);
