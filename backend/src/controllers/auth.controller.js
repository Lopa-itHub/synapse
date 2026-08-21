const bcrypt = require("bcryptjs");
const otpGenerator = require("otp-generator");
const User = require("../models/user.model");
const OTP = require("../models/otp.model");
const sendOTP = require("../services/mail.service");
const jwt = require("jsonwebtoken");

const signup = async (req, res) => {
    try {
        const { name, username, email, password } = req.body;

        if (!name || !username || !email || !password) {
            return res.status(400).json({
                message: "All fields are required",
            })
        }

        const existingEmail = await User.findOne({ email });

        if (existingEmail) {
            return res.status(400).json({
                message: "Email already exists",
            })
        }

        const existingUsername = await User.findOne({ username });

        if (existingUsername) {
            return res.status(400).json({
                message: "Username already exists",
            })
        }


        const hashedPassword = await bcrypt.hash(password, 10);

        const otp = otpGenerator.generate(6, {
            upperCaseAlphabets: false,
            lowerCaseAlphabets: false,
            specialChars: false,
        })

        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        await OTP.deleteMany({
            email,
            purpose: "signup",
        });

        await OTP.create({
            email,
            otp,
            purpose: "signup",

            tempUserData: {
                name,
                username,
                password: hashedPassword,
            },

            expiresAt,
        })

        await sendOTP(email, otp);

        return res.status(200).json({
            message: "OTP sent successfully",
        })
    }
    catch (err) {
        console.error("Signup Error: ", err);

        return res.status(500).json({
            message: "Internal server error",
        })
    }
}


const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and OTP are required",
            })
        }

        const otpDoc = await OTP.findOne({
            email,
            otp,
            purpose: "signup",
        })

        if (!otpDoc) {
            return res.status(400).json({
                message: "Invalid or expired OTP",
            });
        }

        const newUser = await User.create({
            name: otpDoc.tempUserData.name,
            username: otpDoc.tempUserData.username,
            email: otpDoc.email,
            password: otpDoc.tempUserData.password,
        })

        await OTP.deleteOne({ _id: otpDoc._id })

        return res.status(201).json({
            message: "Account created successfully. Please login.",
        });

    }
    catch (err) {
        console.error("OTP Verification Error:", err);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
}
 

const resendOTP = async (req, res) => {
    try {

        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required",
            });
        }

        const existingOTP = await OTP.findOne({
            email,
            purpose: "signup",
        });

        if (!existingOTP) {
            return res.status(404).json({
                message: "Signup session expired. Please signup again.",
            });
        }

        const otp = otpGenerator.generate(6, {
            upperCaseAlphabets: false,
            lowerCaseAlphabets: false,
            specialChars: false,
        });

        const expiresAt =
            new Date(Date.now() + 5 * 60 * 1000);

        existingOTP.otp = otp;
        existingOTP.expiresAt = expiresAt;

        await existingOTP.save();

        await sendOTP(email, otp);

        return res.status(200).json({
            message: "OTP resent successfully",
        });

    }
    catch (err) {

        console.error("Resend OTP Error:", err);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
};

const login = async (req, res) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier) {
            return res.status(400).json({
                message: "Email or Username is required",
            })
        }

        if (!password) {
            return res.status(400).json({
                message: "Password is required",
            })
        }

        const user = await User.findOne({ 
            $or: [
                {email: identifier.toLowerCase()},
                {username: identifier.toLowerCase()},
            ]
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid user or password"
            })
        }

        const isPasswordMatch = await bcrypt.compare(password, user.password);

        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Invalid email or password",
            });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d",
            },
        )

        return res.status(200).json({
            message: "Login successfull",

            token,

            user: {
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
                profilePic: user.profilePic,
                bio: user.bio,
                role: user.role,
            },
        })
    }
    catch (err) {
        console.error("Login Error: ", err);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
}

const forgotPassword = async (req, res) => {
    try{
        const {email} = req.body;

        const user = await User.findOne({email});

        if(!user){
            return res.status(404).json({
                message: "User not found",
            })
        }

        //generate otp
        const otp = otpGenerator.generate(6,
            {
                upperCaseAlphabets: false,
                lowerCaseAlphabets: false,
                specialChars: false
            }
        )

        const expiresAt = new Date(
            Date.now() + 5 * 60 *1000
        )

        //Remove old reset-password OTPS
        await OTP.deleteMany({
            email,
            purpose: "reset-password"
        })

        //save otp
        await OTP.create({
            email,
            otp,
            purpose: "reset-password",
            expiresAt,
        })

        //send mail
        await sendOTP(email, otp);

        return res.status(200).json({
            message: "Password reset OTP sent",
        })
    }
    catch(err){
        console.error("Error: ", err);

        return res.status(500).json({
            message: "Internal server error",
        })
    }
}

const verifyResetOTP = async (req, res) => {
    try{
        const {email, otp} = req.body;

        if(!email || !otp){
            return res.status(404).json({
                message: "Email and OTP are required",
            })
        }

        const otpDoc = await OTP.findOne({
            email,
            otp,
            purpose: "reset-password",
        })

        if(!otpDoc){
            return res.status(404).json({
                message: "Invalid or Expired OTP",
            })
        }

        await OTP.deleteOne({
            _id: otpDoc._id,
        })

        return res.status(200).json({
            message: "OTP verified successfully"
        })
    }
    catch(err){
        console.error("Verify Reset OTP Error:", err);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
}

const resetPassword = async (req, res) => {
    try{
        const {email, password} = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required",
            });
        }

        const user = await User.findOne({email});

        if(!user){
            return res.status(404).json({
                message: "User not found",
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        user.password = hashedPassword;

        await user.save();

        return res.status(200).json({
            message: "Password reset successfully",
        });
    }
    catch(err){
        console.error("Reset Password Error:", err);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
}

module.exports = {
    signup,
    verifyOTP,
    resendOTP,
    login,
    forgotPassword,
    verifyResetOTP,
    resetPassword
}