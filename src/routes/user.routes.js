const express = require("express");
const router = express.Router();
// const { registerUser,loginUser,updatePassword,updateUsername,deleteUser } = require("../controllers/user.controller");
const auth=require("../controllers/user.controller");

// Register route
router.post("/user/register", auth.registerUser);

// Login route
router.post("/user/login", auth.loginUser);

// verify otp route for login
router.post("/user/verify-otp",auth.verifyOtp);

// update route(password)
router.patch("/user/forgotPassword/:id", auth.updatePassword);

// update route(username)
router.put("/user/username/:id", auth.updateUsername);

// delete route
router.delete("/user/delete/:id", auth.deleteUser);

module.exports = router;



