const User = require("../models/user.model");
const jwt = require("jsonwebtoken");
const cookie = require("cookie-parser");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

// Register - save user to MongoDB
const registerUser = async (req, res) => {
    try {
        const { username, phone, password } = req.body;

        // check if user already exists
        const existingUser = await User.findOne({ $or: [{ username }, { phone }] });
        if (existingUser) {
            if (existingUser.username === username) {
                return res.status(400).json({
                    message: `${username} already taken!`
                });
            }
            if (existingUser.phone === phone) {
                return res.status(400).json({
                    message: `user with ${phone} phone number already exists!`
                });
            }
        }

        // hash password (Bcrypt)
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // save new user to DB
        const newUser = await User.create({ username, phone, password: hashedPassword });

        // creating a token of the user
        const token = jwt.sign({
            id: newUser._id

        }, process.env.jwt_secretkey);

        res.cookie("token", token);

        res.status(201).json({
            message: "User registered successfully!",
            user: {
                username, phone
            }
        });


    } catch (err) {
        res.status(500).json({ message: err.message || "Something went wrong" });
    }
};

// Login - check user credentials
const loginUser = async (req, res) => {
    try {
        const { username, password, phone } = req.body;

        // login with username and password
        if (username && password) {
            const user = await User.findOne({ username });

            if (!user) {
                return res.status(404).json({ message: "user not found,please register first!" });
            }

            // compare password 
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({
                    message: "invalid password!"
                });
            }

            const token = jwt.sign({
                id: user._id
            }, process.env.jwt_secretkey);

            res.cookie("token", token);

            res.status(200).json({
                message: "login successful!"
            });
        }
        // login with otp(send otp on phone number)
        else if (phone) {
            const user = await User.findOne({ phone });

            if (!user) {
                return res.status(404).json({ message: "user not found,please register first!" });
            }

            // generate otp
            // const otp = Math.floor(1000 + Math.random() * 9000).toString();
            const otp = crypto.randomInt(100000, 999999).toString();
            const otpExpiry = new Date(Date.now() + 2 * 60 * 1000); // otp valid for 2-minutes


            console.log("OTP in DB:", otp);
            console.log("OTP Expiry in DB:", user.otpExpiry);  // if null → schema issue
            console.log("Current time:", new Date());

            // store otp in db
            await User.findOneAndUpdate({ phone }, { otp, otpExpiry });

            // send otp to the user
            console.log(`otp is---> ${otp}`);

            return res.status(200).json({
                message: `otp sent to ${phone}`
            });
        }
        else {
            return res.status(400).json({
                message: "provide username and password to login!"
            });
        }

    } catch (err) {
        res.status(400).json({
            message: err.message
        });
    }
};

// verify OTP-login access to user
const verifyOtp = async (req, res) => {
    try {
        const { phone, otp } = req.body;

        // fetch user
        const user = await User.findOne({ phone });

        if (!user) {
            return res.status(404).json({
                message: "user not found!"
            });
        }

        // check otp expiry first
        if (!user.otpExpiry || user.otpExpiry < new Date()) {
            return res.status(401).json({ message: "OTP expired, please request a new one!" });
        }

        //validate OTP
        if (user.otp !== otp) {
            return res.status(401).json({
                message: "invalid otp!"
            });
        }

        // clear otp from the database after login/expiry
        await User.findOneAndUpdate({ phone }, { otp: null, otpExpiry: null });

        // generate JWT
        const token = jwt.sign({
            id: user._id
        }, process.env.jwt_secretkey);

        res.cookie("token", token);

        res.status(200).json({
            message: "login successful!"
        });
    }
    catch (err) {
        res.status(400).json({
            message: err.message || "error,please try later!"
        })
    }
}


// update-password of the user
const updatePassword = async (req, res) => {
    try {
        const password = req.body.password;
        const user_id = req.params.id;

        const updatedPassword = await User.findByIdAndUpdate(
            user_id,
            { $set: { password } },
            { new: true, runValidators: true }
        );

        if (!updatedPassword) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Password updated successfully!",
            user: updatedPassword
        });

    } catch (err) {
        res.status(400).json({
            message: "Couldn't update your password!"
        });
    }
};

// update username of the user
const updateUsername = async (req, res) => {
    try {
        const user_id = req.params.id;
        const username = req.body.username;

        const user = await User.findByIdAndUpdate(
            user_id,
            { $set: { username } },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Username updated successfully!",
            // user: user
        });

    } catch (err) {
        res.status(400).json({
            message: err.message || "Can't update your username right now! Please try later"
        });
    }
};

// delete user from the database
const deleteUser = async (req, res) => {
    try {
        const user_id = req.params.id;

        const user = await User.findById(user_id);

        if (!user) {
            res.status(404).json({
                message: "user not found!"
            });
        }

        await User.findByIdAndDelete(user_id);
        res.status(200).json({
            message: "user deleted successfully!"
        })
    }
    catch (err) {
        res.status(400).json({
            message: err.message || "somthig went wrong!please try later"
        });
    }
};


module.exports = { registerUser, loginUser, verifyOtp, updatePassword, updateUsername, deleteUser };