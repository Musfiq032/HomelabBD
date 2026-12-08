'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

interface CartContextType {
    cartItems: any[];
    addToCart: (item: any) => boolean;
    removeFromCart: (id: any) => void;
    clearCart: () => void;

    // Single selected package
    selectedPackage: any | null;
    setSelectedPackage: (item: any) => void;
    clearSelectedPackage: () => void;

    // Single selected hospital
    selectedHospital: any | null;
    setSelectedHospital: (item: any) => void;
    clearSelectedHospital: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
    const [cartItems, setCartItems] = useState<any[]>([]);
    const [selectedPackage, setSelectedPackageState] = useState<any | null>(null);
    const [selectedHospital, setSelectedHospitalState] = useState<any | null>(null);

    // Load from localStorage
    useEffect(() => {
        const storedCart = localStorage.getItem('cart');
        const storedPackage = localStorage.getItem('selectedPackage');
        const storedHospital = localStorage.getItem('selectedHospital');

        if (storedCart) setCartItems(JSON.parse(storedCart));
        if (storedPackage) setSelectedPackageState(JSON.parse(storedPackage));
        if (storedHospital) setSelectedHospitalState(JSON.parse(storedHospital));
    }, []);

    // Persist to localStorage
    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cartItems));
    }, [cartItems]);

    useEffect(() => {
        if (selectedPackage) {
            localStorage.setItem('selectedPackage', JSON.stringify(selectedPackage));
        } else {
            localStorage.removeItem('selectedPackage');
        }
    }, [selectedPackage]);

    useEffect(() => {
        if (selectedHospital) {
            localStorage.setItem('selectedHospital', JSON.stringify(selectedHospital));
        } else {
            localStorage.removeItem('selectedHospital');
        }
    }, [selectedHospital]);

    // Cart methods
    const addToCart = (item: any): boolean => {
        const exists = cartItems.some((i) => i._id === item._id);
        if (exists) return false;
        setCartItems((prev) => [...prev, item]);
        return true;
    };

    const removeFromCart = (id: any) => {
        setCartItems((prev) => prev.filter((item) => item._id !== id));
    };

    const clearCart = () => setCartItems([]);

    // Package methods
    const setSelectedPackage = (item: any) => setSelectedPackageState(item);
    const clearSelectedPackage = () => setSelectedPackageState(null);

    // Hospital methods
    const setSelectedHospital = (item: any) => setSelectedHospitalState(item);
    const clearSelectedHospital = () => setSelectedHospitalState(null);

    return (
        <CartContext.Provider
            value={{
                cartItems,
                addToCart,
                removeFromCart,
                clearCart,
                selectedPackage,
                setSelectedPackage,
                clearSelectedPackage,
                selectedHospital,
                setSelectedHospital,
                clearSelectedHospital,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within a CartProvider');
    return context;
};
