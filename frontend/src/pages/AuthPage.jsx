import React from 'react'
import { useState, useEffect } from 'react';
import SynapseLogo from "../assets/synapse-logo.png";
import LoginForm from '../components/auth/LoginForm';
import SignupForm from '../components/auth/SignupForm';
import OTPForm from '../components/auth/OTPForm';
import ResetPasswordForm from '../components/auth/ResetPasswordForm';

const AuthPage = () => {

    const [authView, setAuthView] = useState(() => {
        return localStorage.getItem("authView") || "login";
    });

    const [signupEmail, setSignupEmail] = useState("");

    useEffect(() => {
        localStorage.setItem("authView", authView);
    }, [authView]);

    return (
        <div className='bg-black text-white min-h-screen flex flex-col gap-4 items-center pb-10'>
            <div className='w-full flex justify-center sticky top-0 bg-black shadow-md shadow-gray-800 py-2'>
                <img src={SynapseLogo} alt="logo" className='w-full md:w-[60vh] bg-cover overflow-hidden' />
            </div>
            <div className='grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-10 w-full max-w-7xl px-5 lg:px-10'>
                <div className='flex flex-col items-start gap-10 pt-0 lg:pt-20'>
                    <div className='flex justify-center'>
                        <p className='text-3xl text-gray-300 font-medium'>
                            Where conversations meet <span className='bg-linear-to-r from-fuchsia-700 via-blue-600 to-sky-500 bg-clip-text text-transparent'>Intelligence</span>
                        </p>
                    </div>
                    <div>
                        <p className='text-md text-gray-400 font-medium'>
                            Connect with people, exchange ideas, and get instant AI assistance directly inside your conversations.
                        </p>
                    </div>
                </div>
                <>
                    {authView === "login" && (
                        <div className='flex flex-col justify-center items-start'>
                            <LoginForm setAuthView={setAuthView} />
                        </div>
                    )}

                    {authView === "signup" && (
                        <div className='flex flex-col items-start'>
                            <SignupForm setAuthView={setAuthView} setSignupEmail={setSignupEmail} />
                        </div>
                    )}

                    {authView === "otp" && (
                        <div className='flex flex-col items-start'>
                            <OTPForm setAuthView={setAuthView} signupEmail={signupEmail} />
                        </div>
                    )}

                    {authView === "reset-password" && (
                        <div className='flex flex-col items-start'>
                            <ResetPasswordForm setAuthView={setAuthView} />
                        </div>
                    )}
                </>
            </div>
        </div>
    )
}

export default AuthPage
