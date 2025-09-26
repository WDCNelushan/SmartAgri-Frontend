import { X, User, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function BuyerLoginModal({ isOpen, onClose, message }) {
    const navigate = useNavigate();

    if (!isOpen) return null;

    const handleLogin = () => {
        onClose();
        navigate('/login');
    };

    const handleSignUp = () => {
        onClose();
        navigate('/register');
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6 relative">
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                    <X className="w-6 h-6" />
                </button>

                {/* Icon */}
                <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                        <User className="w-8 h-8 text-green-600" />
                    </div>
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-gray-800 text-center mb-2">
                    Buyer Account Required
                </h3>

                {/* Message */}
                <p className="text-gray-600 text-center mb-6">
                    {message || "Please login with a buyer account to continue with your purchase."}
                </p>

                {/* Buttons */}
                <div className="flex flex-col space-y-3">
                    <button
                        onClick={handleLogin}
                        className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center"
                    >
                        <User className="w-5 h-5 mr-2" />
                        Login
                    </button>
                    
                    <button
                        onClick={handleSignUp}
                        className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center"
                    >
                        <UserPlus className="w-5 h-5 mr-2" />
                        Sign Up as Buyer
                    </button>
                </div>

                {/* Additional Info */}
                <p className="text-xs text-gray-500 text-center mt-4">
                    Only buyers can add items to cart and make purchases
                </p>
            </div>
        </div>
    );
}
