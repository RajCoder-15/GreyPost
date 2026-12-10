const express = require("express");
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


router.get("/login", (req, res) => {
    res.render("login");
});


router.post("/register", register);

router.post("/login", login);

router.get("/logout", logout);



router.get("/me", isLoggedIn, (req,res)=>{
    res.status(200).json(req.user);
})

router.post("/forgot-password/send-otp", sendResetOtp);
router.post("/forgot-password/verify-otp", verifyResetOtp);
router.post("/forgot-password/reset", resetPassword);


module.exports = router;