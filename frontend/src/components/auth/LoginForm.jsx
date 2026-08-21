import React from 'react'
import { useState } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const LoginForm = ({ setAuthView }) => {

    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState(false);

    const [formData, setFromData] = useState({
        identifier: "",
        password: "",
    })

    const handleChange = (e) => {
        setFromData({
            ...formData,
            [e.target.name]: e.target.value, 
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        const {identifier, password} = formData;

        let newErrors = {};

        if(!formData.identifier){
            newErrors.identifier = "Registerd Email or Username is required";
        }

        if(!formData.password){
            newErrors.password = "Password is required";
        }

        setErrors(newErrors);

        if(Object.keys(newErrors).length === 0){
            try{
                const res = await axios.post(
                    "http://localhost:3000/api/auth/login",
                    {
                        identifier: formData.identifier,
                        password: formData.password,
                    }
                )

                toast.success(res.data.message);

                localStorage.setItem(
                    "token",
                    res.data.token
                )

                localStorage.setItem(
                    "user",
                    JSON.stringify(res.data.user)
                )

                console.log(res.data);

                setTimeout(() => {
                    navigate("/layout");
                }, 2000);
            }
            catch(err){
                toast.error(err.response?.data?.message || "Login failed")
            }
        }
    }

    return (
        <div className='bg-linear-to-br from-fuchsia-600 via-blue-800 to-sky-500 w-full lg:w-3/4 p-0.5 rounded-md text-sm'>
            <form onSubmit={handleSubmit} className='flex flex-col gap-5 bg-gray-950 p-5 rounded-md'>
                <input 
                    type="text" 
                    name='identifier'
                    value={formData.identifier}
                    onChange={handleChange}
                    placeholder='Enter your email or username' 
                    className='border border-gray-950 border-b-white p-2 rounded' 
                />
                <p className="text-red-500 text-sm">{errors.identifier}</p>

                <div className='flex flex-col gap-1.5'>
                    <div className='relative'>
                        <input
                            type={showPassword ? "text" : "password"} 
                            name = "password"
                            value = {formData.password}
                            onChange={handleChange}
                            placeholder='Enter your password' 
                            className='w-full p-2 border border-gray-900 border-b-white rounded' 
                        />
                        <span 
                            className="absolute right-2 top-2 cursor-pointer text-sm font-medium text-white bg-blue-500 px-2 py-0.5 rounded-lg hover:border hover:border-white"
                            onClick={() => {setShowPassword(!showPassword)}}
                        >
                            {showPassword ? "Hide" : "Show"}
                        </span>
                    </div>
                    <div className='flex justify-end text-sky-500 cursor-pointer hover:underline'>
                        Forgot password ?
                    </div>
                </div>
                <p className="text-red-500 text-sm">{errors.password}</p>

                <div className='flex justify-center p-4'>
                    <button type='submit' className='bg-linear-to-r from-fuchsia-600 via-blue-500 to-sky-500 w-28 h-8 rounded-lg py-1 font-medium hover:cursor-pointer hover:border-2 hover:border-white hover:scale-[1.02] transition-all'>
                        Login
                    </button>
                </div>

                <div className='flex flex-col items-center text-gray-300'>
                    <p>Don't have an account ?</p>
                    <div
                        onClick={() => setAuthView("signup")}
                        className='text-sky-500 cursor-pointer hover:underline'
                    >
                        Create Account
                    </div>
                </div>
            </form>
        </div>
    )
}

export default LoginForm
