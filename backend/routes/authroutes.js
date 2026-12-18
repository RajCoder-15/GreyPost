
const express = require("express");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const router = express.Router();
const isLoggedIn = require("../middleware/authmiddleware");

const {
    register,
    login,
    logout
} = require("../controllers/authcontroller");

const {
    sendResetOtp,
    verifyResetOtp,
    resetPassword
} = require("../controllers/passwordController");

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
};

router.get("/login", (req, res) => {
    res.render("login");
});

router.post("/register", register);
router.post("/login", login);
router.get("/logout", logout);

router.get("/me", isLoggedIn, (req, res) => {
    res.status(200).json(req.user);
});

router.post("/forgot-password/send-otp", sendResetOtp);
router.post("/forgot-password/verify-otp", verifyResetOtp);
router.post("/forgot-password/reset", resetPassword);

router.get(
    "/auth/google",
    passport.authenticate("google", {
        scope: ["profile", "email"],
        session: false,
        prompt: "select_account"
    })
);

router.get(
    "/auth/google/callback",
    passport.authenticate("google", {
        session: false,
        failureRedirect: `${FRONTEND_URL}/login`
    }),
    (req, res) => {
        const token = jwt.sign(
            {
                email: req.user.email,
                userid: req.user._id
            },
            process.env.JWT_SECRET
        );

        res.cookie("token", token, cookieOptions);

        res.redirect(`${FRONTEND_URL}/`);
    }
);

module.exports = router;
