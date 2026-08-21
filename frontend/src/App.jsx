import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import AuthPage from './pages/AuthPage';
import Layout from './pages/Layout';

const App = () => {
  return (
    <BrowserRouter>
      <ToastContainer
        position="top-right"
        autoClose={2000}
        theme="dark"
        newestOnTop
      />
      <Routes>
        <Route path="/" element={<AuthPage />} />
        <Route path='/layout' element={<Layout/>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
