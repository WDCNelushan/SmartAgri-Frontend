import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { updateCropStock } from '../utils/azureBackendForCropsApi';

const OrderForm = ({ cropId, cropName, stockLevel, price, farmerId, onOrderComplete }) => {
  const { user } = useAuth();
  const [cropDetails, setCropDetails] = useState(null);

  // Fetch crop details including farmerId
  useEffect(() => {
    const fetchCropDetails = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/crops/${cropId}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
        console.log('Fetched crop details:', response.data);
        setCropDetails(response.data);
      } catch (error) {
        console.error('Error fetching crop details:', error);
      }
    };

    if (cropId) {
      fetchCropDetails();
    }
  }, [cropId]);

  console.log('OrderForm - Current user:', user);
  console.log('Token in localStorage:', localStorage.getItem('token'));
  console.log('VITE_BACKEND_URL:', import.meta.env.VITE_BACKEND_URL);
  
  const [formData, setFormData] = useState({
    quantity: 1,
    email: user?.email || '',
    address: '',
    phone: '',
    district: '',
    selectedDriver: ''
  });
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [loadingDrivers, setLoadingDrivers] = useState(false);

  // Function to fetch available drivers based on district
  const fetchAvailableDrivers = async (district) => {
    if (!district) return;
    
    setLoadingDrivers(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/drivers/available`,
        {
          params: {
            district: district
          },
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Log the raw response to debug
      console.log('Available drivers response:', response.data);

      // Set the available drivers directly from the response
      const drivers = Array.isArray(response.data) ? response.data : response.data.drivers || [];
      console.log('Processed drivers:', drivers);
      setAvailableDrivers(drivers);
    } catch (error) {
      console.error('Error fetching drivers:', error);
      toast.error('Failed to fetch available drivers');
    } finally {
      setLoadingDrivers(false);
    }
  };

  // Watch for district changes to fetch available drivers
  useEffect(() => {
    if (formData.district) {
      fetchAvailableDrivers(formData.district);
    }
  }, [formData.district]);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Validation functions
  const validateEmail = (email) => {
    // Allows letters, numbers, dots in the middle, and any valid domain
    const emailRegex = /^[a-zA-Z]+[a-zA-Z0-9]*([.][a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.][a-zA-Z0-9]+)*\.(com|lk)$/;
    
    if (!email) return 'Email is required';
    
    // Check if email starts with a number
    if (/^[0-9]/.test(email)) {
      return 'Email cannot start with a number';
    }
    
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
    if (!/^0\d{9}$/.test(cleanedPhone)) return 'Phone number must start with 0 and be exactly 10 digits';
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
      if (!value || numValue <= 0) {
        setErrors(prev => ({ ...prev, quantity: 'Quantity must be greater than 0' }));
      } else if (numValue > stockLevel) {
        setErrors(prev => ({ ...prev, quantity: `Quantity cannot exceed available stock (${stockLevel} kg)` }));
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

      // Get the token from localStorage first
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found. Please login again.');
      }

      // Log the cropId and user details for debugging
      console.log('Order Debug Info:', {
        cropId,
        cropName,
        price,
        userDetails: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      });

      // Calculate total price
      const totalAmount = price * formData.quantity;
      
      // Create order data structure matching backend format
      const orderData = {
        email: formData.email,
        address: formData.address,
        phone: formData.phone,
        district: formData.district,
        driverId: formData.selectedDriver,
        status: 'Pending',
        orderedItems: [
          {
            cropId: cropId,
            quantity: formData.quantity,
            cropDetails: {
              name: cropName,
              price: price,
              farmerId: cropDetails?.farmerId // Include farmerId in the order
            }
          }
        ]
      };

      console.log('Order data structure:', {
        orderData,
        user: {
          id: user.id,
          email: user.email
        }
      });

      // Log the exact data being sent
      console.log('Attempting to submit order with data:', {
        endpoint: `${import.meta.env.VITE_BACKEND_URL}/api/orders`,
        orderData: orderData,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!token) {
        throw new Error('No authentication token found. Please login again.');
      }

      try {
        console.log('Sending order request...');
        console.log('Sending order data:', orderData);
        // Create order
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
        
        console.log('Order created successfully:', response.data);
        
        // Log the structure to help debug
        console.log('Response structure check:', {
            isArray: Array.isArray(response.data),
            hasId: response.data?._id ? 'yes' : 'no',
            orderedItems: response.data?.orderedItems || response.data[0]?.orderedItems,
            fullStructure: JSON.stringify(response.data, null, 2)
        });

        // After successful order creation, update crop stock
        try {
            const newStockLevel = stockLevel - formData.quantity;
            console.log(`Updating crop stock from ${stockLevel} to ${newStockLevel} (ordered: ${formData.quantity})`);
            await updateCropStock(cropId, newStockLevel);
            console.log('Crop stock updated successfully');
        } catch (stockError) {
            console.error('Error updating crop stock:', stockError);
            // Don't throw here - order was successful, stock update is secondary
            toast.error('Order placed but failed to update stock. Please refresh the page.');
        }

        // After successful order creation, create notification
        try {
            console.log('Full order response:', response.data);
            console.log('Using farmerId from props:', farmerId);
            
            if (farmerId) {
                console.log('Found farmerId:', farmerId);
                // Create notification according to your backend requirements
                // Get the buyer's email from the logged-in user
                const buyerEmail = user?.email || formData.email;
                console.log('Creating notification with buyer email:', buyerEmail);
                console.log('User object:', user);
                console.log('Form data:', formData);

                const notificationMessage = `New order placed for your ${cropName} by ${buyerEmail}`;
                console.log('Generated notification message:', notificationMessage);

                const notificationData = {
                    farmer_id: farmerId,
                    message: notificationMessage,
                    notification_type: 'order_placed'
                };
                
                console.log('Preparing notification with data:', notificationData);

                console.log('Creating notification:', notificationData);

                // Send notification using your notification API endpoint
                console.log('Sending notification request with data:', {
                    url: `${import.meta.env.VITE_BACKEND_URL}/api/notifications`,
                    notificationData,
                    token: token ? 'Token present' : 'No token'
                });

                const notificationResponse = await axios.post(
                    `${import.meta.env.VITE_BACKEND_URL}/api/notifications`,
                    notificationData,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    }
                );

                console.log('Notification created successfully:', {
                    status: notificationResponse.status,
                    data: notificationResponse.data
                });
            } else {
                console.error('No farmerId found in order response');
            }
        } catch (notificationError) {
            console.error('Error creating notification:', {
                error: notificationError.message,
                response: notificationError.response?.data
            });
            // Don't throw here - we still want to consider the order successful
        }

        if (response && response.data) {
            console.log('Order process completed successfully');
            toast.success('Order placed successfully!');
            // Pass the new stock level back to parent component
            const newStockLevel = stockLevel - formData.quantity;
            onOrderComplete && onOrderComplete(newStockLevel);
        }
      } catch (orderError) {
        // Detailed error logging
        console.error('Order creation error:', {
          error: orderError.message,
          status: orderError.response?.status,
          statusText: orderError.response?.statusText,
          responseData: orderError.response?.data,
          requestData: orderData,
          endpoint: `${import.meta.env.VITE_BACKEND_URL}/api/orders`
        });

        // Log the actual response data from server
        if (orderError.response?.data) {
          console.error('Server error details:', {
            message: orderError.response.data.message,
            error: orderError.response.data.error,
            details: orderError.response.data.details
          });
        }

        // Log the request that was sent
        console.error('Request that caused error:', {
          url: `${import.meta.env.VITE_BACKEND_URL}/api/orders`,
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          data: orderData
        });

        throw orderError;
      }
    } catch (error) {
      console.error('Order placement error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText,
        stack: error.stack
      });

      // Show the actual server error message if available
      if (error.response?.data?.message) {
        console.error('Server error message:', error.response.data.message);
      }
      
      // Handle specific error cases
      if (error.response) {
        if (error.response.status === 401) {
          toast.error('Your session has expired. Please login again.');
          window.location.href = '/login';
          return;
        }
        if (error.response.status === 500) {
          // Show more specific error if available from server
          const errorMessage = error.response.data?.message || 'Server error. Please try again later.';
          console.error('Server error details:', errorMessage);
          toast.error(errorMessage);
        } else {
          const errorMessage = error.response.data?.message || 'Failed to place order. Please try again.';
          console.error('API error:', errorMessage);
          toast.error(errorMessage);
        }
      } else if (error.request) {
        console.error('Network error - no response received');
        toast.error('No response from server. Please check your internet connection.');
      } else {
        console.error('Request setup error:', error.message);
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
              <p className="text-xs text-gray-500 mb-2">Enter the complete delivery address within the selected district</p>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                required
                placeholder="Enter detailed delivery address including street name, building number, and landmarks"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 ease-in-out resize-none"
                rows="3"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Delivery District *
              </label>
              <p className="text-xs text-gray-500 mb-2">Select the district where you want the items to be delivered</p>
              <select
                name="district"
                value={formData.district}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 ease-in-out"
              >
                <option value="">Select District</option>
                <option value="Colombo">Colombo</option>
                <option value="Gampaha">Gampaha</option>
                <option value="Kalutara">Kalutara</option>
                <option value="Kandy">Kandy</option>
                <option value="Matale">Matale</option>
                <option value="Nuwara Eliya">Nuwara Eliya</option>
                <option value="Galle">Galle</option>
                <option value="Matara">Matara</option>
                <option value="Hambantota">Hambantota</option>
                <option value="Jaffna">Jaffna</option>
                <option value="Kilinochchi">Kilinochchi</option>
                <option value="Mannar">Mannar</option>
                <option value="Vavuniya">Vavuniya</option>
                <option value="Mullaitivu">Mullaitivu</option>
                <option value="Batticaloa">Batticaloa</option>
                <option value="Ampara">Ampara</option>
                <option value="Trincomalee">Trincomalee</option>
                <option value="Kurunegala">Kurunegala</option>
                <option value="Puttalam">Puttalam</option>
                <option value="Anuradhapura">Anuradhapura</option>
                <option value="Polonnaruwa">Polonnaruwa</option>
                <option value="Badulla">Badulla</option>
                <option value="Monaragala">Monaragala</option>
                <option value="Ratnapura">Ratnapura</option>
                <option value="Kegalle">Kegalle</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Select Driver *
              </label>
              <select
                name="selectedDriver"
                value={formData.selectedDriver}
                onChange={handleInputChange}
                required
                disabled={!formData.district || loadingDrivers}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 ease-in-out"
              >
                <option value="">
                  {loadingDrivers 
                    ? 'Loading drivers...' 
                    : !formData.district 
                    ? 'Select a district first'
                    : availableDrivers.length === 0 
                    ? 'No drivers available in this district' 
                    : 'Select a driver'}
                </option>
                {availableDrivers.map(driver => (
                  <option key={driver._id} value={driver._id}>
                    {driver.name} - {driver.vehicleType} ({driver.district})
                  </option>
                ))}
              </select>
              {formData.district && !loadingDrivers && availableDrivers.length === 0 && (
                <p className="mt-1 text-sm text-red-500">
                  No drivers available in {formData.district}. Please select a different district.
                </p>
              )}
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