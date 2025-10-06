// pages/VerifyEmailPage.jsx

import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import apiClient from '../../utils/axiosConfig';
import { toast } from 'react-hot-toast';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let didRun = false;
    const verify = async () => {
        if (didRun) return;
        didRun = true;
        if (!token) {
        toast.error("Invalid verification link");
        setLoading(false);
        return;
        }
        try {
        const res = await apiClient.get(`/api/users/verify-email?token=${token}`);
        if (res.data.success) {
            toast.success(res.data.message);
            setSuccess(true);
        } else {
            toast.error(res.data.message);
        }
        } catch (error) {
        //toast.error(error.response?.data?.message || "Failed to verify email");
        } finally {
        setLoading(false);
        }
    };
    verify();
  
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <p className="text-teal-700">Verifying your email...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
        {success ? (
          <>
            <h2 className="text-2xl font-bold text-green-600">✅ Email Verified!</h2>
            <p className="text-gray-600 mt-2">Your account has been verified successfully.</p>
            <button
              onClick={() => navigate('/login')}
              className="mt-4 inline-block bg-teal-600 hover:bg-teal-700 text-white py-2 px-6 rounded-lg"
            >
              Log In Now
            </button>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-red-600">❌ Invalid Link</h2>
            <p className="text-gray-600 mt-2">The verification link is invalid or has expired.</p>
            <button
              onClick={() => navigate('/forgot-password')}
              className="mt-4 inline-block text-teal-600 hover:text-teal-800"
            >
              Request new verification email
            </button>
          </>
        )}
      </div>
    </div>
  );
}