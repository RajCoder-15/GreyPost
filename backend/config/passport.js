
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const userModel = require("../models/user");

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                const email = profile.emails?.[0]?.value?.toLowerCase();

                if (!email || !profile.emails?.[0]?.verified) {
                    return done(null, false, {
                        message: "Google email is not verified"
                    });
                }

                let user = await userModel.findOne({
                    googleId: profile.id
                });

                if (user) {
                    return done(null, user);
                }

                user = await userModel.findOne({ email });

                if (user) {
                    if (user.googleId && user.googleId !== profile.id) {
                        return done(null, false, {
                            message: "This email is linked to another Google account"
                        });
                    }

                    user.googleId = profile.id;

                    if (!user.profilepic || user.profilepic === "default.webp") {
                        user.profilepic = profile.photos?.[0]?.value || "default.webp";
                    }

                    await user.save();

                    return done(null, user);
                }

                let baseUsername = email
                    .split("@")[0]
                    .toLowerCase()
                    .replace(/[^a-z0-9_]/g, "");

                if (!baseUsername) {
                    baseUsername = "google_user";
                }

                let username = baseUsername;
                let count = 1;

                while (await userModel.findOne({ username })) {
                    username = `${baseUsername}${count}`;
                    count++;
                }

                user = await userModel.create({
                    username,
                    name: profile.displayName || username,
                    email,
                    googleId: profile.id,
                    profilepic: profile.photos?.[0]?.value || "default.webp"
                });

                return done(null, user);

            } catch (error) {
                return done(error, null);
            }
        }
    )
);

module.exports = passport;
