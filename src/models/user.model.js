const mongoose = require("mongoose");

// define the structure of the user data
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,      // no duplicate usernames
        trim: true         // removes extra spaces
    },
    password: {
        type: String,
        required: true
    },
    phone:{
        type:String,
        unique:true,
        required:true
    },
    otp:{
        type:String,
        default:null
    },
    otpExpiry:{
        type:Date,
        default:null
    }
},
    {
        timestamps: true   // adds createdAt and updatedAt automatically
    });

module.exports = mongoose.model("User", userSchema);