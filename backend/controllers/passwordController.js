
const userModel = require("../models/user");
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

const hashOtp = otp =>
    crypto
        .createHmac("sha256", process.env.JWT_SECRET)
        .update(otp)
        .digest("hex");

const hashToken = token =>
    crypto.createHash("sha256").update(token).digest("hex");

const safeCompare = (a, b) => {
    const first = Buffer.from(a, "hex");
    const second = Buffer.from(b, "hex");

    return first.length === second.length &&
        crypto.timingSafeEqual(first, second);
};

const sendResetOtp = async (req, res) => {
    try {
        const email = String(req.body.email || "").trim();

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await userModel.findOne({
            email: { $regex: `^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
        });

        const genericMessage =
            "If an account exists with this email, an OTP has been sent.";

        if (!user) {
            return res.status(200).json({
                message: genericMessage
            });
        }

        const now = Date.now();

        if (
            user.resetPasswordOtpLastSentAt &&
            now - user.resetPasswordOtpLastSentAt.getTime() < 60000
        ) {
            return res.status(200).json({
                message: genericMessage
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        user.resetPasswordOtpHash = hashOtp(otp);
        user.resetPasswordOtpExpiresAt = new Date(now + 10 * 60 * 1000);
        user.resetPasswordOtpAttempts = 0;
        user.resetPasswordOtpLastSentAt = new Date(now);
        user.resetPasswordTokenHash = null;
        user.resetPasswordTokenExpiresAt = null;

        await user.save();

        try {
            await transporter.sendMail({
                from: process.env.SMTP_FROM || process.env.SMTP_USER,
                to: user.email,
                subject: "GreyPost Password Reset OTP",
                text: `Your GreyPost password reset OTP is ${otp}. It expires in 10 minutes. If you did not request this, ignore this email.`,
                html: `
                    <div style="font-family:Arial,sans-serif;padding:24px;color:#211A29">
                        <h2>GreyPost Password Reset</h2>
                        <p>Use this OTP to reset your password:</p>
                        <h1 style="letter-spacing:8px;color:#593568">${otp}</h1>
                        <p>This OTP expires in 10 minutes.</p>
                        <p>If you did not request this, ignore this email.</p>
                    </div>
                `
            });
        } catch (mailError) {
            user.resetPasswordOtpHash = null;
            user.resetPasswordOtpExpiresAt = null;
            user.resetPasswordOtpLastSentAt = null;
            await user.save();

            throw mailError;
        }

        return res.status(200).json({
            message: genericMessage
        });

    } catch (error) {
        console.error("Send OTP error:", error.message);

        return res.status(500).json({
            message: "Unable to send OTP right now. Please try again later."
        });
    }
};

const verifyResetOtp = async (req, res) => {
    try {
        const email = String(req.body.email || "").trim();
        const otp = String(req.body.otp || "").trim();

        if (!email || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                message: "Enter a valid six-digit OTP."
            });
        }

        const user = await userModel.findOne({
            email: { $regex: `^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
        });

        if (
            !user ||
            !user.resetPasswordOtpHash ||
            !user.resetPasswordOtpExpiresAt
        ) {
            return res.status(400).json({
                message: "Invalid or expired OTP."
            });
        }

        if (user.resetPasswordOtpExpiresAt.getTime() < Date.now()) {
            user.resetPasswordOtpHash = null;
            user.resetPasswordOtpExpiresAt = null;
            user.resetPasswordOtpAttempts = 0;
            await user.save();

            return res.status(400).json({
                message: "OTP has expired. Please request a new one."
            });
        }

        if (user.resetPasswordOtpAttempts >= 5) {
            user.resetPasswordOtpHash = null;
            user.resetPasswordOtpExpiresAt = null;
            await user.save();

            return res.status(429).json({
                message: "Too many incorrect attempts. Request a new OTP."
            });
        }

        if (!safeCompare(hashOtp(otp), user.resetPasswordOtpHash)) {
            user.resetPasswordOtpAttempts += 1;
            await user.save();

            return res.status(400).json({
                message: "Incorrect OTP."
            });
        }

        const resetToken = crypto.randomBytes(32).toString("hex");

        user.resetPasswordOtpHash = null;
        user.resetPasswordOtpExpiresAt = null;
        user.resetPasswordOtpAttempts = 0;
        user.resetPasswordTokenHash = hashToken(resetToken);
        user.resetPasswordTokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await user.save();

        return res.status(200).json({
            message: "OTP verified successfully.",
            resetToken
        });

    } catch (error) {
        console.error("Verify OTP error:", error.message);

        return res.status(500).json({
            message: "Unable to verify OTP."
        });
    }
};

const resetPassword = async (req, res) => {
    try {
        const email = String(req.body.email || "").trim();
        const resetToken = String(req.body.resetToken || "");
        const password = String(req.body.password || "");

        if (!email || !resetToken || password.length < 8) {
            return res.status(400).json({
                message: "Provide valid details. Password must be at least 8 characters."
            });
        }

        const user = await userModel.findOne({
            email: { $regex: `^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
        });

        if (
            !user ||
            !user.resetPasswordTokenHash ||
            !user.resetPasswordTokenExpiresAt ||
            user.resetPasswordTokenExpiresAt.getTime() < Date.now() ||
            !safeCompare(hashToken(resetToken), user.resetPasswordTokenHash)
        ) {
            return res.status(400).json({
                message: "Password reset session is invalid or expired. Start again."
            });
        }

        user.password = await bcrypt.hash(password, 10);

        user.resetPasswordOtpHash = null;
        user.resetPasswordOtpExpiresAt = null;
        user.resetPasswordOtpAttempts = 0;
        user.resetPasswordOtpLastSentAt = null;
        user.resetPasswordTokenHash = null;
        user.resetPasswordTokenExpiresAt = null;

        await user.save();

        return res.status(200).json({
            message: "Password reset successful. Please log in with your new password."
        });

    } catch (error) {
        console.error("Reset password error:", error.message);

        return res.status(500).json({
            message: "Unable to reset password."
        });
    }
};

module.exports = {
    sendResetOtp,
    verifyResetOtp,
    resetPassword
};
