const mongoose = require("mongoose");

const otpSchema = mongoose.Schema({
    email: {
        type: String,
        required: true,
        trim: true,
    },

    otp: {
        type: String,
        required: true,
    },

    purpose: {
        type: String,
        enum: ["signup", "reset-password", "change-email"],
        required: true,
    },

    tempUserData: {
        name: String,
        username: String,
        password: String,
    },

    expiresAt: {
        type: Date,
        required: true,
        expires: 0,
    }
},
    {
        timestamps: true,
    }
)

module.exports = mongoose.model("opt", otpSchema);