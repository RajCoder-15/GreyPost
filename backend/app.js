
require("dotenv").config();

const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");

const app = express();
app.set("trust proxy",1);

const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const passport = require("./config/passport");

app.use(passport.initialize());

app.use(express.static(path.join(__dirname, "public")));


const authRoutes = require("./routes/authroutes");
const userRoutes = require("./routes/userroutes");
const postRoutes = require("./routes/postroutes");
const commentRoutes = require("./routes/commentroutes");
const notificationRoutes = require("./routes/notificationroutes");
const bookmarkRoutes = require("./routes/bookmarkroutes");
const assistantRoutes = require("./routes/assistantroutes");

app.use("/", authRoutes);
app.use("/", userRoutes);
app.use("/", postRoutes);
app.use("/comments", commentRoutes);
app.use("/notifications", notificationRoutes);
app.use("/bookmarks", bookmarkRoutes);
app.use("/assistant", assistantRoutes);


app.get("/", (req, res) => {
    res.status(200).json({
        message: "GreyPost API is running"
    });
});


const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("MongoDB connection failed:", err);
        process.exit(1);
    });
