import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const OrderForm = ({ cropId, cropName, stockLevel, price, onOrderComplete }) => {
  const { user } = useAuth();
  console.log('Current user:', user);
  console.log('Token in localStorage:', localStorage.getItem('token'));
  
  const [formData, setFormData] = useState({
    quantity: 1,
    email: user?.email || '',
    address: '',
    phone: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Validation functions
  const validateEmail = (email) => {
    // Allows letters, numbers, dots in the middle, and any valid domain
    const emailRegex = /^[a-zA-Z0-9]+([.][a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.][a-zA-Z0-9]+)*\.(com|lk)$/;
    
    if (!email) return 'Email is required';
    
    // Check for any special characters except @ and .
    if (/[^a-zA-Z0-9@.]/.test(email)) {
      return 'Email cannot contain special characters except @ and .';
    }
    
    // Check for consecutive dots
    if (email.includes('..')) {
      return 'Email cannot contain consecutive dots';
    }
    
    if (!emailRegex.test(email)) {
      return 'Please enter a valid email address (must end with .com or .lk)';
    }
    
    return '';
  };

  const validatePhone = (phone) => {
    // Remove any spaces or non-digit characters for validation
    const cleanedPhone = phone.replace(/\D/g, '');
    if (!phone) return 'Phone number is required';
    if (!/^\d{10}$/.test(cleanedPhone)) return 'Phone number must be exactly 10 digits';
    return '';
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    setErrors(prev => ({ ...prev, [name]: '' }));

    // Validate fields on change
    if (name === 'email') {
      const error = validateEmail(value);
      if (error) setErrors(prev => ({ ...prev, email: error }));
    }
    else if (name === 'phone') {
      const error = validatePhone(value);
      if (error) setErrors(prev => ({ ...prev, phone: error }));
    }
    else if (name === 'quantity') {
      const numValue = parseInt(value);
      if (numValue <= 0 || numValue > stockLevel) {
        setErrors(prev => ({ ...prev, quantity: `Quantity must be between 1 and ${stockLevel}` }));
      } else {
        setFormData(prev => ({ ...prev, quantity: numValue }));
        setErrors(prev => ({ ...prev, quantity: '' }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Debug token and auth state
    console.log('Token at submit:', localStorage.getItem('token'));
    console.log('User at submit:', user);
    
    if (formData.quantity <= 0 || formData.quantity > stockLevel) {
      toast.error('Invalid quantity');
      return;
    }

    // Validate all fields before submission
    const emailError = validateEmail(formData.email);
    const phoneError = validatePhone(formData.phone);
    const addressError = !formData.address ? 'Delivery address is required' : '';

    const newErrors = {
      email: emailError,
      phone: phoneError,
      address: addressError
    };

    setErrors(newErrors);

    // Check if there are any errors
    if (emailError || phoneError || addressError) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setIsLoading(true);
    try {
      if (!user) {
        throw new Error('User must be logged in to place an order');
      }

      // Log the cropId for debugging
      console.log('CropId received:', cropId);

      const orderData = {
        email: formData.email,
        address: formData.address,
        phone: formData.phone,
        status: 'Pending',
        farmerId: cropId.split('-')[0], // Extract farmerId from cropId
        orderedItems: [{
          cropId: cropId,
          cropName: cropName,
          quantity: formData.quantity,
          price: price
        }]
      };

      // Log the complete order data for debugging
      console.log('Submitting order data:', orderData);

      // Get the token from localStorage
      const token = localStorage.getItem('token');
      console.log('Using token:', token);
      
      if (!token) {
        throw new Error('No authentication token found. Please login again.');
      }

      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/orders`,
        orderData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.message === 'Order created successfully') {
        toast.success('Order placed successfully!');
        onOrderComplete && onOrderComplete();
      } else {
        throw new Error(response.data.message || 'Failed to create order');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      
      // Handle specific error cases
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        if (error.response.status === 401) {
          toast.error('Your session has expired. Please login again.');
          // Optionally, redirect to login page
          window.location.href = '/login';
          return;
        }
        toast.error(error.response.data?.message || 'Failed to place order. Please try again.');
      } else if (error.request) {
        // The request was made but no response was received
        toast.error('No response from server. Please check your internet connection.');
      } else {
        // Something happened in setting up the request that triggered an Error
        toast.error(error.message || 'Failed to place order. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-h-[calc(100vh-8rem)] overflow-y-auto px-4">
      <div className="max-w-2xl mx-auto py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Crop Name
              </label>
              <input
                type="text"
                value={cropName}
                disabled
                className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="example: john.doe@domain.com"
                pattern="[a-zA-Z0-9.]+@[a-zA-Z0-9.]+\.(com|lk)"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 transition-all duration-200 ease-in-out ${
                  errors.email 
                    ? 'border-red-500 focus:ring-red-200' 
                    : 'border-gray-200 focus:ring-green-500 focus:border-transparent'
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-500">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Delivery Address *
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 ease-in-out resize-none"
                rows="3"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
                maxLength="10"
                pattern="[0-9]{10}"
                placeholder="0771234567 (10 digits)"
                onKeyPress={(e) => {
                  // Only allow digits
                  if (!/[0-9]/.test(e.key)) {
                    e.preventDefault();
                  }
                }}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 transition-all duration-200 ease-in-out ${
                  errors.phone 
                    ? 'border-red-500 focus:ring-red-200' 
                    : 'border-gray-200 focus:ring-green-500 focus:border-transparent'
                }`}
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-500">{errors.phone}</p>
              )}
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Quantity (kg) *
              </label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                min="1"
                max={stockLevel}
                required
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 ease-in-out"
              />
              <p className="text-sm text-gray-600 mt-1">
                Available stock: {stockLevel} kg
              </p>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Total Price
              </label>
              <input
                type="text"
                value={`Rs. ${(price * formData.quantity).toFixed(2)}`}
                disabled
                className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-50"
              />
            </div>
          </div>

          <div className="sticky bottom-0 bg-white pt-4 pb-2 border-t border-gray-100 mt-6">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 disabled:bg-gray-400 font-semibold text-base transition-colors duration-200 ease-in-out shadow-md hover:shadow-lg"
            >
              {isLoading ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderForm;