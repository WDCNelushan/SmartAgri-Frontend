import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { updateCropStock } from '../utils/azureBackendForCropsApi';
import { X, User, Package, Truck } from 'lucide-react';

const CartCheckoutForm = ({ isOpen, onClose, onOrderComplete }) => {
  const { user } = useAuth();
  const { cartItems, getGroupedCartItems, clearCart } = useCart();
  
  const [formData, setFormData] = useState({
    email: user?.email || '',
    address: '',
    phone: '',
    district: '',
    selectedDriver: ''
  });
  
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [loadingDrivers, setLoadingDrivers] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const groupedItems = getGroupedCartItems();

  // Fetch available drivers based on district (reusing Buy Now logic)
  const fetchAvailableDrivers = async (district) => {
    if (!district) return;
    
    setLoadingDrivers(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/drivers/available`,
        {
          params: { district: district },
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const drivers = Array.isArray(response.data) ? response.data : response.data.drivers || [];
      setAvailableDrivers(drivers);
    } catch (error) {
      console.error('Error fetching drivers:', error);
      toast.error('Failed to fetch available drivers');
    } finally {
      setLoadingDrivers(false);
    }
  };

  useEffect(() => {
    if (formData.district) {
      fetchAvailableDrivers(formData.district);
    }
  }, [formData.district]);

  // Validation functions (reused from OrderForm)
  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z]+[a-zA-Z0-9]*([.][a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.][a-zA-Z0-9]+)*\.(com|lk)$/;
    
    if (!email) return 'Email is required';
    if (/^[0-9]/.test(email)) return 'Email cannot start with a number';
    if (/[^a-zA-Z0-9@.]/.test(email)) return 'Email cannot contain special characters except @ and .';
    if (email.includes('..')) return 'Email cannot contain consecutive dots';
    if (!emailRegex.test(email)) return 'Please enter a valid email address (must end with .com or .lk)';
    
    return '';
  };

  const validatePhone = (phone) => {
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
    } else if (name === 'phone') {
      const error = validatePhone(value);
      if (error) setErrors(prev => ({ ...prev, phone: error }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all fields
    const emailError = validateEmail(formData.email);
    const phoneError = validatePhone(formData.phone);
    const addressError = !formData.address ? 'Delivery address is required' : '';
    const districtError = !formData.district ? 'District is required' : '';
    const driverError = !formData.selectedDriver ? 'Driver selection is required' : '';

    const newErrors = {
      email: emailError,
      phone: phoneError,
      address: addressError,
      district: districtError,
      selectedDriver: driverError
    };

    setErrors(newErrors);

    if (emailError || phoneError || addressError || districtError || driverError) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setIsLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found. Please login again.');
      }

      console.log('Creating multiple orders for cart checkout...');
      
      const createdOrders = [];
      const stockUpdates = [];
      let totalOrdersCreated = 0;

      // Create separate order for each farmer
      for (const farmerGroup of groupedItems) {
        try {
          console.log(`Creating order for farmer: ${farmerGroup.farmerName}`);
          
          // Create order data structure
          const orderData = {
            email: formData.email,
            address: formData.address,
            phone: formData.phone,
            district: formData.district,
            driverId: formData.selectedDriver,
            status: 'Pending',
            orderedItems: farmerGroup.items.map(item => ({
              cropId: item.cropId,
              quantity: item.quantity,
              cropDetails: {
                name: item.name,
                price: item.price,
                farmerId: item.farmerId
              }
            }))
          };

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

          console.log(`Order created for ${farmerGroup.farmerName}:`, response.data);
          createdOrders.push({
            farmerName: farmerGroup.farmerName,
            orderId: response.data.orderId || response.data._id,
            items: farmerGroup.items
          });
          totalOrdersCreated++;

          // Prepare stock updates - we need to get current stock and subtract ordered quantity
          for (const item of farmerGroup.items) {
            try {
              // Get current crop data to know the current stock
              const token = localStorage.getItem('token');
              const cropResponse = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/crops/${item.cropId}`,
                {
                  headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                  }
                }
              );
              
              const currentStock = cropResponse.data.quantity || cropResponse.data.crop?.quantity || 0;
              const newStock = Math.max(0, currentStock - item.quantity);
              
              stockUpdates.push({
                cropId: item.cropId,
                newStock: newStock,
                orderedQuantity: item.quantity,
                item: item
              });
            } catch (stockCheckError) {
              console.error(`Error getting current stock for ${item.name}:`, stockCheckError);
              // Add to updates anyway with 0 as fallback
              stockUpdates.push({
                cropId: item.cropId,
                newStock: 0,
                orderedQuantity: item.quantity,
                item: item
              });
            }
          }

          // Create notification for farmer
          try {
            const notificationMessage = `New order placed for your crops by ${formData.email}`;
            await axios.post(
              `${import.meta.env.VITE_BACKEND_URL}/api/notifications`,
              {
                farmer_id: farmerGroup.farmerId,
                message: notificationMessage,
                notification_type: 'order_placed'
              },
              {
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
          } catch (notificationError) {
            console.error('Error creating farmer notification:', notificationError);
          }

        } catch (orderError) {
          console.error(`Error creating order for ${farmerGroup.farmerName}:`, orderError);
          toast.error(`Failed to create order for ${farmerGroup.farmerName}`);
        }
      }

      // Update stock for all items
      console.log('Updating stock for all items...');
      for (const stockUpdate of stockUpdates) {
        try {
          await updateCropStock(stockUpdate.cropId, stockUpdate.newStock);
          console.log(`Stock updated for crop ${stockUpdate.cropId}: ${stockUpdate.newStock} (reduced by ${stockUpdate.orderedQuantity})`);
        } catch (stockError) {
          console.error(`Error updating stock for crop ${stockUpdate.cropId}:`, stockError);
          toast.error(`Order placed but failed to update stock for ${stockUpdate.item.name}`);
        }
      }

      // Create driver notification with multiple pickups
      try {
        const pickupList = createdOrders.map(order => 
          `${order.farmerName} (${order.items.length} items)`
        ).join(', ');
        
        const driverMessage = `New multi-pickup delivery job: ${pickupList}. Total orders: ${totalOrdersCreated}`;
        
        await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/api/notifications`,
          {
            userId: formData.selectedDriver,
            type: 'new_delivery',
            message: driverMessage,
            isRead: false
          },
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
      } catch (driverNotificationError) {
        console.error('Error creating driver notification:', driverNotificationError);
      }

      if (totalOrdersCreated > 0) {
        const farmerNames = createdOrders.map(order => order.farmerName).join(', ');
        toast.success(`🎉 ${totalOrdersCreated} orders created successfully with farmers: ${farmerNames}`);
        
        // Clear cart and close modal
        clearCart();
        onClose();
        
        // Redirect to order history
        if (onOrderComplete) {
          onOrderComplete();
        }
      } else {
        throw new Error('No orders were created successfully');
      }

    } catch (error) {
      console.error('Cart checkout error:', error);
      toast.error(error.message || 'Failed to complete checkout. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-lg z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-semibold text-green-700">Checkout</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          {/* Order Summary */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-3 flex items-center">
              <Package className="w-5 h-5 mr-2" />
              Order Summary
            </h3>
            <div className="space-y-2">
              {groupedItems.map((farmerGroup) => (
                <div key={farmerGroup.farmerId} className="flex justify-between items-center">
                  <div className="flex items-center">
                    <User className="w-4 h-4 mr-2 text-green-600" />
                    <span className="text-sm">
                      {farmerGroup.farmerName} ({farmerGroup.items.length} items)
                    </span>
                  </div>
                  <span className="text-sm font-medium">Rs. {farmerGroup.subtotal}</span>
                </div>
              ))}
              <div className="border-t pt-2 flex justify-between items-center font-semibold">
                <span>Total ({groupedItems.length} orders):</span>
                <span className="text-green-600">
                  Rs. {groupedItems.reduce((total, group) => total + group.subtotal, 0)}
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="Enter complete delivery address"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                rows="3"
              />
              {errors.address && (
                <p className="mt-1 text-sm text-red-500">{errors.address}</p>
              )}
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Delivery District *
              </label>
              <select
                name="district"
                value={formData.district}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
              {errors.district && (
                <p className="mt-1 text-sm text-red-500">{errors.district}</p>
              )}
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
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
              {errors.selectedDriver && (
                <p className="mt-1 text-sm text-red-500">{errors.selectedDriver}</p>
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

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:bg-gray-400 flex items-center"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating Orders...
                  </>
                ) : (
                  <>
                    <Truck className="w-4 h-4 mr-2" />
                    Place {groupedItems.length} Orders
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CartCheckoutForm;