const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    }
})

async function sendOTP(email, otp){
    try{
        await transporter.sendMail({
            from: process.env.EMAIL_USER,

            to: email,

            subject: "Synapse email verification",

            html: `
            <div style="font-family: Arial; padding: 20px;">
                <h2>Welcome to Synapse</h2>

                <p>Your OTP for email verification is:</p>

                <h1>${otp}</h1>

                <p>This OTP will expire in 5 minutes.</p>
            </div>
            `,
        })

        console.log("OTP email send successfully");
    }
    catch(err){
        console.error("Email sending error:", err);
        throw err;
    }
}

module.exports = sendOTP;