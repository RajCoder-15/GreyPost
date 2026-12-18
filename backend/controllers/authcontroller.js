
const userModel = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Cookie settings for local and production
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
};

const register = async (req, res) => {
    try {
        let { email, password, name, username, age } = req.body;

        let existingUser = await userModel.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(409).send("Email or username already exists");
        }

        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        const user = await userModel.create({
            username,
            name,
            email,
            age,
            password: hash
        });

        const token = jwt.sign(
            {
                email: email,
                userid: user._id
            },
            process.env.JWT_SECRET
        );

        res.cookie("token", token, cookieOptions);

        res.status(201).json({
            message: "Registration successful"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Registration failed" });
    }
};


const login = async (req, res) => {
    try {
        let { email, password } = req.body;

        let user = await userModel.findOne({ email });

        if (!user) {
            return res.status(401).send("Email or password is incorrect");
        }

        const result = await bcrypt.compare(password, user.password);

        if (!result) {
            return res.status(401).send("Email or password is incorrect");
        }

        const token = jwt.sign(
            {
                email: email,
                userid: user._id
            },
            process.env.JWT_SECRET
        );

        res.cookie("token", token, cookieOptions);

        res.status(200).json({
            message: "Login successful"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Login failed" });
    }
};


const logout = (req, res) => {

    res.clearCookie("token", cookieOptions);

    res.status(200).json({
        message: "Logout successful"
    });
};


module.exports = {
    register,
    login,
    logout
};
