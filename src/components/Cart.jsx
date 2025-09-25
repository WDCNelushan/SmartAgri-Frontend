import { ShoppingCart, X, Plus, Minus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Cart({ isOpen, onClose }) {
    const { cartItems, cartTotal, removeFromCart, updateQuantity } = useCart();

    if (!isOpen) return null;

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
                            <h2 className="text-xl font-semibold">Your Cart</h2>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Cart Items */}
                    <div className="flex-1 overflow-y-auto p-4">
                        {cartItems.length === 0 ? (
                            <div className="text-center text-gray-500 mt-10">
                                Your cart is empty
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {cartItems.map((item) => (
                                    <div key={item.cropId} className="flex gap-4 bg-white p-4 rounded-lg border">
                                        {/* Item Image */}
                                        <div className="w-24 h-24 bg-gray-50 rounded-md overflow-hidden">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="w-full h-full object-contain rounded-md"
                                            />
                                        </div>

                                        {/* Item Details */}
                                        <div className="flex-1">
                                            <h3 className="font-semibold">{item.name}</h3>
                                            <p className="text-sm text-gray-600">
                                                Price: ${item.price.toFixed(2)} / unit
                                            </p>
                                            
                                            {/* Quantity Controls */}
                                            <div className="flex items-center gap-2 mt-2">
                                                <button
                                                    onClick={() => updateQuantity(item.cropId, item.quantity - 1)}
                                                    className="p-1 hover:bg-gray-100 rounded"
                                                >
                                                    <Minus className="w-4 h-4" />
                                                </button>
                                                <span className="w-8 text-center">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.cropId, item.quantity + 1)}
                                                    className="p-1 hover:bg-gray-100 rounded"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                                
                                                {/* Remove Item */}
                                                <button
                                                    onClick={() => removeFromCart(item.cropId)}
                                                    className="ml-auto p-1 hover:bg-red-100 hover:text-red-500 rounded"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>

                                            {/* Item Total */}
                                            <p className="text-right text-sm font-semibold mt-2">
                                                Total: ${(item.price * item.quantity).toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Cart Footer */}
                    <div className="border-t p-4">
                        <div className="flex justify-between items-center mb-4">
                            <span className="font-semibold">Total Amount:</span>
                            <span className="font-semibold">${cartTotal.toFixed(2)}</span>
                        </div>
                        <button
                            className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50"
                            disabled={cartItems.length === 0}
                            onClick={() => {/* Implement checkout logic */}}
                        >
                            Proceed to Checkout
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}