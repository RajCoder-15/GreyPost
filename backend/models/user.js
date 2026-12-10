
const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/projectdb");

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

    password: {
        type: String,
        required: true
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
        required: true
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
    ]
});

module.exports = mongoose.model("user", userSchema);
