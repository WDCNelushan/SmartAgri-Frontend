import { ShoppingCart, X, Plus, Minus, Trash2, User, Package } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartCheckoutForm from './CartCheckoutForm';

export default function Cart({ isOpen, onClose }) {
    const { cartItems, cartTotal, removeFromCart, updateQuantity, getGroupedCartItems, getTotalFarmers, getTotalItems } = useCart();
    const [showCheckout, setShowCheckout] = useState(false);
    const navigate = useNavigate();

    if (!isOpen) return null;

    const groupedItems = getGroupedCartItems();
    const totalFarmers = getTotalFarmers();
    const totalItems = getTotalItems();

    const handleOrderComplete = () => {
        setShowCheckout(false);
        onClose();
        navigate('/buyer/OverView');
    };

    return (
        <>
            {/* Backdrop with blur effect */}
            <div 
                className="fixed inset-0 backdrop-blur-sm z-50"
                onClick={onClose}
            ></div>
            
            {/* Cart Panel */}
            <div className="fixed right-0 top-0 h-full w-full max-w-md z-50 shadow-2xl">
                <div className="bg-white h-full flex flex-col">
                    {/* Cart Header */}
                    <div className="flex justify-between items-center p-4 border-b">
                        <div className="flex items-center">
                            <ShoppingCart className="w-6 h-6 mr-2" />
                            <div>
                                <h2 className="text-xl font-semibold">Your Cart</h2>
                                {cartItems.length > 0 && (
                                    <p className="text-sm text-gray-600">
                                        {totalItems} items from {totalFarmers} farmer{totalFarmers !== 1 ? 's' : ''}
                                    </p>
                                )}
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Cart Items */}
                    <div className="flex-1 overflow-y-auto p-4">
                        {cartItems.length === 0 ? (
                            <div className="text-center text-gray-500 mt-10">
                                <Package className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                <p className="text-lg font-medium">Your cart is empty</p>
                                <p className="text-sm">Add some crops to get started!</p>
                            </div>
                        ) : (

                            <div className="space-y-6">
                                {groupedItems.map((farmerGroup) => (
                                    <div key={farmerGroup.farmerId} className="bg-gray-50 rounded-lg p-4 border">
                                        {/* Farmer Header */}
                                        <div className="flex items-center mb-4 pb-2 border-b border-gray-200">
                                            <User className="w-5 h-5 text-green-600 mr-2" />
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-gray-800">{farmerGroup.farmerName}</h3>
                                                <p className="text-sm text-gray-600">
                                                    {farmerGroup.items.length} item{farmerGroup.items.length !== 1 ? 's' : ''}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-green-600">
                                                    Rs. {farmerGroup.subtotal}
                                                </p>
                                            </div>

                                        </div>

                                        {/* Farmer's Items */}
                                        <div className="space-y-3">
                                            {farmerGroup.items.map((item) => (
                                                <div key={item.cropId} className="flex gap-3 bg-white p-3 rounded-md border">
                                                    {/* Item Image */}
                                                    <div className="w-16 h-16 flex-shrink-0">
                                                        <img
                                                            src={item.image || '/placeholder-crop.svg'}
                                                            alt={item.name}
                                                            className="w-full h-full object-cover rounded-md"
                                                            onError={(e) => {
                                                                e.target.src = '/placeholder-crop.svg';
                                                            }}
                                                        />
                                                    </div>

                                                    {/* Item Details */}
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-medium text-gray-800 truncate">{item.name}</h4>
                                        <p className="text-sm text-gray-600">
                                            Rs. {item.price} per kg
                                        </p>                                                        {/* Quantity Controls */}
                                                        <div className="flex items-center justify-between mt-2">
                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    onClick={() => updateQuantity(item.cropId, item.quantity - 1)}
                                                                    className="p-1 hover:bg-gray-100 rounded"
                                                                >
                                                                    <Minus className="w-3 h-3" />
                                                                </button>
                                                                <span className="w-8 text-center text-sm font-medium">
                                                                    {item.quantity} kg
                                                                </span>
                                                                <button
                                                                    onClick={() => updateQuantity(item.cropId, item.quantity + 1)}
                                                                    className="p-1 hover:bg-gray-100 rounded"
                                                                >
                                                                    <Plus className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                            
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-sm font-semibold text-gray-800">
                                                                    Rs. {(item.price * item.quantity)}
                                                                </span>
                                                                <button
                                                                    onClick={() => removeFromCart(item.cropId)}
                                                                    className="p-1 hover:bg-red-100 hover:text-red-500 rounded"
                                                                >
                                                                    <Trash2 className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Cart Footer */}
                    <div className="border-t p-4">
                        <div className="space-y-2 mb-4">
                            {totalFarmers > 1 && (
                                <div className="text-sm text-gray-600 bg-blue-50 p-2 rounded border-l-4 border-blue-400">
                                    <p>📋 <strong>Checkout will create {totalFarmers} separate orders</strong></p>
                                    <p>One order per farmer, all delivered to your address</p>
                                </div>
                            )}
                            <div className="flex justify-between items-center">
                                <span className="font-semibold text-lg">Grand Total:</span>
                                <span className="font-bold text-lg text-green-600">Rs. {cartTotal}</span>
                            </div>
                        </div>
                        <button
                            className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium transition-colors duration-200"
                            disabled={cartItems.length === 0}
                            onClick={() => setShowCheckout(true)}
                        >
                            Proceed to Checkout
                        </button>
                    </div>
                </div>
            </div>

            {/* Cart Checkout Form */}
            <CartCheckoutForm 
                isOpen={showCheckout}
                onClose={() => setShowCheckout(false)}
                onOrderComplete={handleOrderComplete}
            />
        </>
    );
}