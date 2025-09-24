import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext();

export function useCart() {
    return useContext(CartContext);
}

export function CartProvider({ children }) {
    const [cartItems, setCartItems] = useState([]);
    const [cartTotal, setCartTotal] = useState(0);

    // Load cart from localStorage on initial render
    useEffect(() => {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            setCartItems(JSON.parse(savedCart));
        }
    }, []);

    // Update localStorage whenever cart changes
    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cartItems));
        calculateTotal();
    }, [cartItems]);

    const calculateTotal = () => {
        const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        setCartTotal(total);
    };

    const addToCart = (item) => {
        setCartItems(prevItems => {
            const existingItem = prevItems.find(i => i.cropId === item.cropId);
            
            if (existingItem) {
                return prevItems.map(i => 
                    i.cropId === item.cropId 
                        ? { ...i, quantity: i.quantity + item.quantity }
                        : i
                );
            }
            
            return [...prevItems, item];
        });
    };

    const removeFromCart = (cropId) => {
        setCartItems(prevItems => prevItems.filter(item => item.cropId !== cropId));
        toast.success('Removed from cart');
    };

    const updateQuantity = (cropId, quantity) => {
        if (quantity < 1) {
            removeFromCart(cropId);
            return;
        }

        setCartItems(prevItems =>
            prevItems.map(item =>
                item.cropId === cropId
                    ? { ...item, quantity }
                    : item
            )
        );
    };

    const clearCart = () => {
        setCartItems([]);
        localStorage.removeItem('cart');
        toast.success('Cart cleared');
    };

    const value = {
        cartItems,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}