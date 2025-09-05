import { useState } from 'react';
import axios from 'axios';
import {toast} from 'react-hot-toast';
import logoImg from '/Logo.png';

export default function LoginPage() {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});

    function validateForm() {
        const newErrors = {};

        if (!email) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    async function login (e){
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            const res = await axios.post("http://localhost:5000/api/users/login", { 
              email: email, 
              password: password 
            });

            const data = res.data;

            if(data.success){
              toast.success('Login successful!');
              localStorage.setItem('token', data.token);

              //Redirect based on role

              const userRole = data.user.role;

              if(userRole === 'admin'){
                window.location.href = '/admin/dashboard';
              }else if(userRole === 'agriOfficer'){
                window.location.href = '/agriOfficer/dashboard';
              }else if(userRole === 'farmer'){
                window.location.href = '/farmer';
              }else if(userRole === 'buyer'){
                window.location.href = '/buyer/dashboard';
              }else if(userRole === 'driver'){
                window.location.href = '/driver/dashboard';
              }else{
                window.location.href = '/';
              }

            }else{
              toast.error(data.message || 'Login failed. Please try again.');
            }

        } catch (error) {
            console.error('Login error:', error);
            toast.error('Login failed. Please try again.');
        }
    }

  return (
    <div className="min-h-screen w-full bg-green-50">
      <header className="bg-white w-full h-[80px] relative flex items-center shadow-md px-4 lg:px-8">
        <img 
          src={logoImg} 
          alt="SmartAgri Logo" 
          className="h-18 w-auto object-contain ml-50"
          onError={(e) => {
            console.log('Logo failed to load:', e.target.src);
            e.target.style.display = 'none';
          }}
          onLoad={() => console.log('Logo loaded successfully')}
        />
      </header>

      <main className="flex items-center justify-center min-h-[calc(100vh-8rem)] p-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Log In to SmartAgri</h1>
          </div>
          <form onSubmit={login} className="space-y-5">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@gmail.com"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                  ${errors.email
                    ? "border-red-500 focus:ring-red-200"
                    : "border-gray-300 focus:ring-teal-200"
                  }`}
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                  ${errors.password
                    ? "border-red-500 focus:ring-red-200"
                    : "border-gray-300 focus:ring-teal-200"
                  }`}
              />
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password}</p>
              )}
            </div>

            <div className="text-right">
              <a
                href="/forgot-password"
                className="text-sm text-teal-600 hover:text-teal-800 hover:underline"
              >
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-medium py-2.5 px-4 rounded-lg 
              transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-300"
            >
              Log In
            </button>
            </form>

            <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <a
                href="/register"
                className="font-medium text-teal-600 hover:text-teal-800 hover:underline"
              >
                Create one
              </a>
            </p>
          </div>

        </div>
      </main>
    </div>
  );
}
