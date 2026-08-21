import React from 'react'
import { useState } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';

const ResetPasswordForm = () => {

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState(false);

    const [formData, setFromData] = useState({
        email: "",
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

        if(!formData.password){
            newErrors.password = "Password is required";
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

        if(Object.keys(newErrors).length === 0){
            try{
                const res = await axios.post(
                    "http://localhost:3000/api/auth/reset-password",
                    {
                        email: formData.identifier,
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
                <div className='flex justify-center'>
                    <p className='text-xl font-medium text-gray-200'>Reset Password</p>
                </div>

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
                        Reset
                    </button>
                </div>

            </form>
        </div>
    )
}

export default ResetPasswordForm
