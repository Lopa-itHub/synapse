import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const OTPForm = ({ setAuthView, signupEmail }) => {

    const [otp, setOtp] = useState("");

    const [timeLeft, setTimeLeft] = useState(300);
    const [resendTimer, setResendTimer] = useState(30);

    useEffect(() => {

        if (timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);

    }, [timeLeft]);

    useEffect(() => {

        if (resendTimer <= 0) return;

        const timer = setInterval(() => {
            setResendTimer((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);

    }, [resendTimer]);

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(
                "http://localhost:3000/api/auth/verify-otp",
                {
                    email: signupEmail,
                    otp,
                }
            )
            toast.success(res.data.message);

            setAuthView("login");
        }
        catch (err) {
            toast.error(
                err.response?.data?.message ||
                "OTP verification failed"
            );
        }

        console.log(otp);
    };

    const handleResendOTP = async () => {

        try {

            const res = await axios.post(
                "http://localhost:3000/api/auth/resend-otp",
                {
                    email: signupEmail,
                }
            );

            toast.success(res.data.message);

            setTimeLeft(300);
            setResendTimer(30);
            setOtp("");

        }
        catch (err) {

            toast.error(
                err.response?.data?.message ||
                "Failed to resend OTP"
            );
        }
    };

    return (
        <div className="bg-linear-to-br from-fuchsia-600 via-blue-800 to-sky-500 w-full lg:w-130 p-0.5 rounded-md text-sm">

            <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-6 bg-gray-900 p-6 rounded-md"
            >

                <div className="flex justify-center">
                    <p className="text-xl font-medium text-gray-200">
                        Verify OTP
                    </p>
                </div>

                <p className="text-center text-gray-400">
                    Enter the 6-digit OTP sent to <span className="text-cyan-500">{signupEmail}</span>
                </p>

                <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter OTP"
                    maxLength={6}
                    className="border border-gray-900 border-b-white p-2 rounded text-center tracking-widest"
                />

                <p className="text-center text-gray-400">
                    OTP expires in{" "}
                    <span className="text-red-400 font-medium">
                        {minutes}:{seconds.toString().padStart(2, "0")}
                    </span>
                </p>

                <div className="flex justify-center">
                    <button
                        type="submit"
                        className="bg-linear-to-r from-fuchsia-600 via-blue-500 to-sky-500 w-28 h-8 rounded-lg font-medium hover:cursor-pointer hover:border-2 hover:border-white hover:scale-[1.02] transition-all"
                    >
                        Verify
                    </button>
                </div>

                <button
                    type="button"
                    disabled={resendTimer > 0}
                    onClick={handleResendOTP}
                    className={`${resendTimer > 0
                        ? "text-gray-500 cursor-not-allowed"
                        : "text-sky-500 hover:underline"
                        }`}
                >
                    {
                        resendTimer > 0
                            ? `Resend OTP in ${resendTimer}s`
                            : "Resend OTP"
                    }
                </button>

                <div className="flex flex-col items-center text-gray-300">
                    <p>Wrong email?</p>

                    <div
                        onClick={() => setAuthView("signup")}
                        className="text-sky-500 cursor-pointer hover:underline"
                    >
                        Back to Signup
                    </div>
                </div>

            </form>

        </div>
    );
};

export default OTPForm