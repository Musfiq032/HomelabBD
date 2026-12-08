"use client";

import { useCart } from '@/providers/CartProvider';
import { ShoppingBagIcon } from '@heroicons/react/24/solid';
import { ShoppingBagIcon as CartIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import React from 'react'
export default function Cart() {
    const { cartItems } = useCart();

    return (
        <>
            {/* Floating Cart Button (Desktop) */}
            <div className='fixed right-0 top-1/2 -translate-y-1/2 z-30 hidden md:block'>
                <Link
                    href={'/cart-details'}
                    className="bg-primary shadow-lg hover:shadow-xl text-white rounded-l-lg 2xl:px-4 px-2 2xl:py-3 py-2 font-medium cursor-pointer transition-all duration-300 hover:pl-5 flex items-center gap-2"
                >
                    <div className="flex flex-col items-center">
                        <ShoppingBagIcon className='2xl:w-5 w-4 2xl:h-5 h-4' />
                        <span className="2xl:text-sm text-xs">{cartItems?.length} {cartItems?.length === 1 ? 'Item' : 'Items'}</span>
                    </div>
                </Link>
            </div>

            {/* Mobile Cart Button */}
            <div className="relative">
                <Link
                    href={'/cart-details'}
                    // onClick={() => setCartOpen(true)}
                    className="p-2 relative text-gray-700 hover:text-primary transition cursor-pointer block"
                    aria-label="Cart"
                >
                    <ShoppingBagIcon className="text-xl w-6 h-6 md:inline-block hidden" />
                    <CartIcon className="text-xl w-6 h-6 inline-block md:hidden" />
                    {cartItems?.length > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                            {cartItems.length}
                        </span>
                    )}
                </Link>
            </div>
        </>
    )
}