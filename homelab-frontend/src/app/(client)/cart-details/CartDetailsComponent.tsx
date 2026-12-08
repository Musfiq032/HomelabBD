'use client';

import { getAllHospitals } from '@/api-services/hospital/getAllHospitals';
import NeedHelpBooking from '@/components/homelab/NeedHelpBooking';
import calculateAmountToPercentage from '@/helpers/calculateAmountToPercentage';
import calculatePercentageToAmount from '@/helpers/calculatePercentageToAmount';
import { toFixedIfNecessary } from '@/helpers/toFixedIfNecessary';
import { useCart } from '@/providers/CartProvider';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { FaTimes, FaChevronLeft, FaShoppingCart } from 'react-icons/fa';
import Swal from 'sweetalert2';

interface Test {
    _id: any; // replace with object ID type if using MongoDB
    name: string;
    price: number;
    available: boolean;
}

interface Hospital {
    code: any;
    name: string;
    tests: Test[];
    logo: string;
}

const CartDetailsComponent = ({ hospitals }: { hospitals: any }) => {
    const { cartItems, setSelectedHospital, removeFromCart } = useCart();
    // Track which hospital details are open
    const [openDetails, setOpenDetails] = useState<Record<number, boolean>>({});
    const router = useRouter()

    // Data group and map by hospital
    const hospitalMap = new Map();

    cartItems.forEach(test => {
        test?.priceVariant.forEach((variant: any) => {
            const { code, hospital, price, discount: discountPercent } = variant;
            if (!hospitalMap.has(code)) {
                hospitalMap.set(code, {
                    code,
                    hospital,
                    logo: "/Logo-blue.svg", // You can customize this
                    tests: []
                });
            }

            hospitalMap.get(code).tests.push({
                _id: test?._id,
                name: test?.name,
                price,
                discount: ((discountPercent / 100) * price).toFixed(2)
            });
        });
    });

    const groupedHospitals = Array.from(hospitalMap.values());

    // Calculate hospital totals and unavailable tests
    const calculateHospitalData = (hospital: Hospital) => {
        // Get test IDs for this hospital based on matching `code`
        const availableTests = cartItems.filter(item =>
            item.priceVariant.some((variant: any) => variant.code === hospital.code));


        // Count unavailable tests
        const unavailableCount = cartItems.length - availableTests.length;

        const subtotal =
            availableTests.reduce((sum, item) => {
                const variant = item.priceVariant.find((v: any) => v.code === hospital.code);
                return sum + (variant ? variant.price : 0);
            }, 0);

        const discountAmount =
            availableTests.reduce((sum, item) => {
                const variant = item.priceVariant.find((v: any) => v.code === hospital.code);
                return sum + (variant ? calculatePercentageToAmount(variant?.discount || 0, variant?.price) : 0);
            }, 0);

        // calculate total
        const filteredHospital = hospitals.filter((h: any) => h?.code === hospital?.code)[0];


        return {
            imgURL: filteredHospital?.imgURL || '',
            subtotal,
            discountPercent: calculateAmountToPercentage(discountAmount, subtotal),
            discountAmount,
            total: subtotal - discountAmount,
            unavailableCount,
            availableTests,
        };
    };

    // Sort grouped hospitals by number of available tests (descending)
    const sortedHospitals = groupedHospitals
        .map(hospital => {
            const { availableTests, total, imgURL } = calculateHospitalData(hospital);
            return {
                ...hospital,
                availableTestsCount: availableTests.length,
                total,
                imgURL
            };
        })
        .sort((a, b) => a.total - b.total)
        .sort((a, b) => b.availableTestsCount - a.availableTestsCount);

    const finalHospitals = sortedHospitals.map(({ availableTestsCount, ...rest }) => rest);


    // Remove test from comparison
    const removeTest = (testId: number) => {
        removeFromCart(testId);
    };

    // Toggle details view for a hospital
    const toggleDetails = (hospitalId: number) => {
        setOpenDetails(prev => ({
            ...prev,
            [hospitalId]: !prev[hospitalId]
        }));
    };

    // handle confirm hospoital
    const handleConfirmHospital = async (hospital: any) => {
        Swal.fire({
            title: "Confirm Hospital?",
            html: `Do you want to proceed with <strong style="color:#3085d6;">${hospital?.hospital}</strong> for your test order?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#28a745", // ✅ Green color
            cancelButtonColor: "#d33",      // ❌ Red for Cancel
            confirmButtonText: "Yes, proceed",
            cancelButtonText: "Cancel",
            reverseButtons: false // ✅ Keeps Confirm on the right (default behavior)
        }).then(async (result) => {
            if (result.isConfirmed) {
                const result = await getAllHospitals(`code=${hospital?.code}&fields=name code _id imgURL address&limit=1`)
                setSelectedHospital(result?.data[0])
                router.push(`/checkout`);
            }
        });
    };

    return (
        <>
            <div className="min-h-screen bg-gray-50 py-4 md:py-8 md:pb-8 pb-8">
                <div className="container mx-auto px-4">
                    {/* Back button */}
                    <div className="mb-4">
                        <button onClick={() => router.back()} className="inline-flex items-center text-primary font-medium cursor-pointer">
                            <FaChevronLeft className="mr-1" /> Back to Tests
                        </button>
                    </div>

                    {/* Page Header */}
                    {
                        cartItems?.length > 0 &&
                        <div className="md:mb-6 mb-4">
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-700 mb-2">
                                Choose <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary">Hospital</span>
                            </h1>
                            <p className="text-gray-600">
                                Review test availability and pricing across our partner hospitals
                            </p>
                        </div>
                    }

                    {/* Cart Summary */}
                    <div className="bg-white rounded-xl shadow-sm p-4 md:mb-6 mb-4">
                        <div className="flex justify-between items-center">
                            <h2 className="text-lg font-bold text-gray-900">Your Selected Tests</h2>
                            <span className="bg-primary text-white rounded-full px-2 py-1 text-xs">
                                {cartItems.length} tests
                            </span>
                        </div>

                        <div className="flex md:flex-wrap gap-2 overflow-auto text-nowrap mt-3">
                            {cartItems.map(item => (
                                <div
                                    key={item._id}
                                    className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center"
                                >
                                    <span>{item.name}</span>
                                    <button
                                        onClick={() => removeTest(item._id)}
                                        className="ml-2 text-red-500 hover:text-red-700 cursor-pointer"
                                    >
                                        <FaTimes className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {
                        finalHospitals?.length > 0 ?
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 md:gap-6 gap-2">
                                    {finalHospitals?.map(hospital => {
                                        const { unavailableCount, subtotal, total, discountPercent } = calculateHospitalData(hospital);
                                        const allTestsAvailable = unavailableCount === 0;
                                        const isOpen = openDetails[hospital?.code] || false;
                                        const hasDiscount = discountPercent > 0;

                                        return (
                                            <div key={hospital?.code} className="group">
                                                <div>
                                                    <div className={`bg-white rounded-xl shadow-sm md:p-6 sm:p-4 p-3 border  ${allTestsAvailable ? 'border-gray-100 hover:border-primary' : 'border-red-400'} hover:shadow-md transition-all duration-300 h-full flex flex-col relative`}>
                                                        {/* Hospital Header */}
                                                        <div className={`relative ${allTestsAvailable ? 'cursor-pointer' : 'cursor-not-allowed'} `}>
                                                            <div className="flex items-center pe-4" onClick={async () => {
                                                                if (allTestsAvailable) {
                                                                    await handleConfirmHospital(hospital);
                                                                }
                                                            }}>
                                                                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden w-10 h-10 sm:mr-3 mr-2  grid place-items-center p-1 shrink-0">
                                                                    <Image
                                                                        width={40}
                                                                        height={40}
                                                                        className="max-w-full max-h-full object-contain"
                                                                        src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${hospital?.imgURL}`}
                                                                        alt={`${hospital?.hospital} logo`}
                                                                    />
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <h3 className="font-semibold text-gray-900 truncate">{hospital?.hospital}</h3>
                                                                    <div className="flex items-center mt-1 gap-3" >
                                                                        <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${allTestsAvailable ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                                                                            {allTestsAvailable ? 'All tests available' : `${unavailableCount} test${unavailableCount > 1 ? 's' : ''} unavailable`}
                                                                        </span>
                                                                    </div>
                                                                </div>

                                                                <div className="text-right pl-2">
                                                                    <div className="font-bold md:text-xl text-base text-primary">৳{(total.toFixed()).toLocaleString()}</div>
                                                                    {hasDiscount && (
                                                                        <div className="text-xs text-gray-400 font-medium flex items-center justify-end gap-1">
                                                                            <span className="line-through">৳{parseInt(subtotal).toLocaleString()}</span>
                                                                            <span className="text-green-600">• Save ৳{(parseInt(subtotal) - toFixedIfNecessary(total, 0)).toLocaleString()}</span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <span className='cursor-pointer absolute z-10 top-1/2 py-3 pe-3 ps-2  -right-9 -translate-1/2' title='See test details' onClick={() => toggleDetails(hospital?.code)}><ChevronDownIcon className={`w-4 h-4 text-blue-800 transition-all duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`} /></span>
                                                        </div>

                                                        <div className={`border-gray-100 ${isOpen ? 'mt-4 border-t' : 'md:border-t md:mt-4'}`}>
                                                            {/* Test Details Panel */}
                                                            {isOpen && (
                                                                <div className="pt-3">
                                                                    <h4 className="font-medium text-gray-900 mb-3 text-sm">Test Prices</h4>
                                                                    <div className="space-y-1 max-h-60 overflow-y-auto pr-2">
                                                                        {cartItems.map((test: any) => {
                                                                            const priceVariant = test?.priceVariant.find((variant: any) => variant.code === hospital?.code);
                                                                            const price = priceVariant?.price;
                                                                            const isPriceAvailable = typeof price === 'number' && !isNaN(price);

                                                                            return (
                                                                                <div
                                                                                    key={test?._id}
                                                                                    className="flex justify-between space-y-1 text-sm border-b border-gray-100 last:border-0"
                                                                                >
                                                                                    <span className="text-gray-600 truncate pr-2">{test?.name}</span>

                                                                                    <span className={`font-medium whitespace-nowrap ${isPriceAvailable ? 'text-green-600' : 'text-red-500'}`}>
                                                                                        {isPriceAvailable ? `৳${price.toLocaleString()}` : 'Unavailable'}

                                                                                        {!isPriceAvailable &&
                                                                                            <button
                                                                                                onClick={() => removeTest(test?._id)}
                                                                                                className="ml-2 text-red-500 hover:text-red-700 cursor-pointer"
                                                                                                title="Delete test"
                                                                                            >
                                                                                                <FaTimes className="w-3 h-3" />
                                                                                            </button>
                                                                                        }
                                                                                    </span>
                                                                                </div>
                                                                            );
                                                                        })}
                                                                        <div className="flex justify-between text-sm pt-2 font-medium bg-gray-50 -mx-2 px-2 py-1.5 rounded">
                                                                            <span className="text-gray-700">Subtotal:</span>
                                                                            <span className="text-gray-900">৳{subtotal.toLocaleString()}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* Book Now Button */}
                                                            {/* Proceed Button with Hover Tooltip */}
                                                            <div className="mt-3 relative group md:block hidden">
                                                                <button
                                                                    onClick={async () => {
                                                                        if (allTestsAvailable) {
                                                                            await handleConfirmHospital(hospital);
                                                                        }
                                                                    }}
                                                                    className={`w-full py-2.5 rounded-lg font-medium flex items-center justify-center transition-all duration-150 text-base
                                            ${allTestsAvailable
                                                                            ? 'bg-gradient-to-r from-primary-dark to-primary text-white shadow hover:shadow-md cursor-pointer'
                                                                            : 'bg-gray-100 text-gray-400 cursor-not-allowed hover:animate-shake'}
                                        `}
                                                                    disabled={!allTestsAvailable}
                                                                >
                                                                    {allTestsAvailable ? 'Confirm Hospital' : 'Cannot Proceed'}
                                                                </button>

                                                                {!allTestsAvailable && (
                                                                    <div className="absolute block top-full mb-2 left-1/2 -translate-x-1/2 z-10 bg-red-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap shadow-lg">
                                                                        Remove unavailable items to proceed
                                                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-0 border-b-4 border-b-red-500 border-l-transparent border-r-transparent"></div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {finalHospitals?.length > 0 && (
                                    <div className="mt-12 mb-6 text-center relative">
                                        <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" aria-hidden="true"></div>
                                        <div className="relative inline-flex">
                                            <Link
                                                href="/diagnostic"
                                                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 ease-in-out font-medium flex items-center space-x-2 group"
                                            >
                                                <span>Add more tests</span>
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1"
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                >
                                                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                                                </svg>
                                            </Link>
                                        </div>
                                    </div>
                                )}
                            </> :
                            <div className="h-full flex flex-col items-center justify-center p-8 text-center">
                                <div className="mb-4 text-gray-300">
                                    <FaShoppingCart size={64} />
                                </div>
                                <h3 className="text-xl font-medium text-gray-900 mb-2">Your cart is empty</h3>
                                <p className="text-gray-500 mb-6">Add some items to get started</p>
                                <Link href={'/diagnostic'}
                                    className="px-6 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition cursor-pointer"
                                >
                                    Add Some Test
                                </Link>
                            </div>
                    }
                </div>
            </div>
            <NeedHelpBooking />
        </>
    );
};

export default CartDetailsComponent;