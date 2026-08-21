import React from 'react'
import { useState } from 'react'
import axios from 'axios';
import { toast } from "react-toastify";

const SignupForm = ({ setAuthView, setSignupEmail }) => {

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState({});

    const [formData, setFromData] = useState({
        name: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
    })

    const handleChange = (e) => {
        setFromData({
            ...formData,
            [e.target.name]: e.target.value,
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        const {
            name,
            username,
            email,
            password,
            confirmPassword,
        } = formData;

        let newErrors = {};

        if (!formData.name) {
            newErrors.name = "Name is required";
        }
        else if (!/^[A-Za-z ]+$/.test(formData.name)) {
            newErrors.name = "Name contain only letters";
        }

        if (!formData.username) {
            newErrors.username = "Username required";
        }
        else if (!/^[a-zA-Z0-9_]{3,20}$/i.test(formData.username)) {
            newErrors.username = "Invalid username";
        }

        if (!formData.email) {
            newErrors.email = "Email required";
        }
        else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)) {
            newErrors.email = "Invalid email";
        }

        if (!formData.password) {
            newErrors.password = "Password required";
        }
        else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(formData.password)) {
            newErrors.password = "Password does not meet requirements";
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = "Confirm password required";
        }
        else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            try {
                const res = await axios.post(
                    "http://localhost:3000/api/auth/signup",
                    {
                        name: formData.name,
                        username: formData.username,
                        email: formData.email,
                        password: formData.password,
                    },
                )
                toast.success("OTP sent successfully");
                setSignupEmail(formData.email);
                setAuthView("otp");
            }
            catch (err) {
                console.error(err);
                toast.error(
                    err.response?.data?.message || "Something went wrong"
                );
            }
        }
    }

    return (
        <div className='bg-linear-to-br from-fuchsia-600 via-blue-800 to-sky-500 w-full lg:w-130 p-0.5 rounded-md text-sm'>

            <form onSubmit={handleSubmit} className='flex flex-col gap-5 bg-gray-900 p-5 rounded-md'>
                <div className='flex justify-center'>
                    <p className='text-xl font-medium text-gray-200'>Create your account</p>
                </div>

                <input type="text" name="name" value={formData.name} onChange={handleChange}
                    placeholder='Enter your name'
                    className='border border-gray-900 border-b-white p-2 rounded'
                />
                <p className="text-red-500 text-sm">{errors.name}</p>

                <input type="text" name="username" value={formData.username} onChange={handleChange}
                    placeholder='Enter a Username'
                    className='border border-gray-900 border-b-white p-2 rounded'
                />
                <p className="text-red-500 text-sm">{errors.username}</p>

                <input type="email" name="email" value={formData.email} onChange={handleChange}
                    placeholder='Enter your email'
                    className='border border-gray-900 border-b-white p-2 rounded'
                />
                <p className="text-red-500 text-sm">{errors.email}</p>

                <div className="relative">
                    <input type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder='Enter password'
                        className='w-full p-2 border border-gray-900 border-b-white rounded'
                    />
                    <span
                        className="absolute right-2 top-2 cursor-pointer text-sm font-medium text-white bg-blue-500 px-2 py-0.5 rounded-lg hover:border hover:border-white"
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        {showPassword ? "Hide" : "Show"}
                    </span>
                </div>
                <p className="text-red-500 text-sm">{errors.password}</p>

                <div className="relative">
                    <input type={showConfirmPassword ? "text" : "password"}
                        name='confirmPassword'
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder='Confirm password'
                        className='w-full p-2 border border-gray-900 border-b-white rounded'
                    />
                    <span
                        className="absolute right-2 top-2 cursor-pointer text-sm font-medium text-white bg-blue-500 px-2 py-0.5 rounded-lg hover:border hover:border-white"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                        {showConfirmPassword ? "Hide" : "Show"}
                    </span>
                </div>
                <p className="text-red-500 text-sm">{errors.confirmPassword}</p>

                <div className='flex justify-center p-4'>
                    <button type='submit' className='bg-linear-to-r from-fuchsia-600 via-blue-500 to-sky-500 w-28 h-8 rounded-lg py-1 font-medium hover:cursor-pointer hover:border-2 hover:border-white hover:scale-[1.02] transition-all'>
                        Send OTP
                    </button>
                </div>

                <div className='flex flex-col items-center text-gray-300'>
                    <p>Already have an account ?</p>
                    <div
                        onClick={() => setAuthView("login")}
                        className='text-sky-500 cursor-pointer hover:underline'
                    >
                        Login
                    </div>
                </div>
            </form>
        </div>
    )
}

export default SignupForm
