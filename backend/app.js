require("dotenv").config();

const express = require("express");

const cookieParser = require("cookie-parser");
const path = require("path");


const mongoose = require("mongoose");

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB connected successfully"))
    .catch(err => console.log(err));

const app = express();
const cors = require("cors");

app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true
    })
);



const authRoutes = require("./routes/authroutes");
const userRoutes = require("./routes/userroutes");
const postRoutes = require("./routes/postroutes");
const commentRoutes = require("./routes/commentroutes");
const notificationRoutes = require("./routes/notificationroutes");
const passport = require("./config/passport");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(passport.initialize());

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);


app.use("/", authRoutes);
app.use("/", userRoutes);
app.use("/", postRoutes);
app.use("/comments", commentRoutes);
app.use("/notifications", notificationRoutes);



app.get("/", (req, res) => {
    res.render("index");
});


app.listen(3000, () => {
    console.log("Server running on port 3000");
});