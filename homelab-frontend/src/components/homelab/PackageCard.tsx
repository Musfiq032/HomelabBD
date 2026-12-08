'use client'

import { getAllHospitals } from '@/api-services/hospital/getAllHospitals';
import { useCart } from '@/providers/CartProvider';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'react-toastify';

interface PackageCardProps {
    _id: string;
    name: string;
    description: string;
    price: number;
    originalPrice?: number;
    image: string;
    tests: any[];
    featured?: boolean;
    slug: string;
    hospital: {
        _id: string;
        code: any;
        name: string;
        imgURL: string;
    };
}

const PackageCard: React.FC<PackageCardProps> = ({
    _id,
    name,
    price,
    originalPrice,
    image,
    tests,
    featured = false,
    hospital,
    slug,
}) => {
    const [showAllTests, setShowAllTests] = useState(false);
    const visibleTests = showAllTests ? tests : tests.slice(0, 3);
    const hasDiscount = originalPrice && originalPrice > price;
    const router = useRouter();

    const { cartItems, setSelectedPackage, setSelectedHospital } = useCart();

    const packageData = {
        _id,
        name,
        price,
        originalPrice,
        image,
        tests,
        featured,
        hospital,
        slug,
    };

    // order confirmed with encoded packaged data send to checkout page
    const handleOrderNow = async () => {

        if (cartItems.length) {
            toast.error('Sorry, you cannot order packages and tests at the same time.', {
                position: "top-right",
                autoClose: 1500,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "colored", // Changes the background to red (for error)
            });
            return false
        }
        setSelectedPackage(packageData);
        const result = await getAllHospitals(`code=${packageData?.hospital?.code}&fields=name code _id imgURL address&limit=1`)
        setSelectedHospital(result?.data[0])

        router.push(`/checkout`);
    };


    return (
        <div className="bg-white flex flex-col justify-between rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100">
            {/* Image with Featured Badge and Price */}
            <Link href={`/package/${packageData?.slug}`} className="relative block">
                <div className="h-32 w-full overflow-hidden">
                    <Image
                        width={500}
                        height={300}
                        src={image}
                        alt={name}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                </div>

                {/* Top-right discount badge */}
                {hasDiscount && (
                    <div className="absolute top-3 right-3 z-10">
                        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-lg flex items-center">
                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clipRule="evenodd" />
                                <path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z" />
                            </svg>
                            Save ৳{(originalPrice - price).toLocaleString()}
                        </div>
                    </div>
                )}

                {/* Price Overlay */}
                <div className="absolute bottom-0 z-20 left-0 right-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent p-4 pb-2 pr-0">
                    <div className="flex justify-between items-center">
                        <div className="flex items-baseline gap-2">
                            <span className="text-white font-bold text-xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                                ৳{price.toLocaleString()}
                            </span>
                            {originalPrice && hasDiscount && (
                                <span className="text-gray-300 text-sm line-through drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
                                    ৳{originalPrice.toLocaleString()}
                                </span>
                            )}
                        </div>


                        <div
                            className="inline-flex"
                        >
                            <span className="relative inline-block bg-[#FF6B6B] text-white text-xs font-semibold leading-none px-2 py-1 pr-4">
                                {tests?.length} Tests

                                {/* Left inward notch (use your page bg instead of white if needed) */}
                                <span
                                    className="absolute right-full top-1/2 -translate-y-1/2 w-0 h-0
                 border-y-[10px] border-y-transparent border-r-[8px] border-r-[#FF6B6B]"
                                />
                            </span>
                        </div>




                    </div>
                </div>
            </Link>

            {/* Card Content */}
            <div className="flex flex-col flex-grow p-4">
                {/* Package Name and Hospital */}
                <Link href={`/package/${packageData?.slug}`} className="mb-3 block">
                    <h3 className="text-base font-bold text-gray-900 line-clamp-2 mb-2 hover:text-primary transition-colors">
                        {name}
                    </h3>
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <Image
                                width={32}
                                height={32}
                                src={hospital?.imgURL}
                                alt={hospital?.name}
                                className="w-8 h-8 rounded-full object-cover border-2 border-white shadow"
                            />
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                        </div>
                        <span className="text-sm font-semibold text-gray-700">{hospital?.name}</span>
                    </div>
                </Link>

                {/* Tests List */}
                <Link href={`/package/${packageData?.slug}`}>
                    <div className="flex-grow mb-3">
                        <ul className="md:space-y-2 space-y-1">
                            {visibleTests.map((test, index) => (
                                <li key={index} className="flex items-start">
                                    <div className="bg-green-100 p-0.5 rounded-full mr-2 mt-0.5">
                                        <svg
                                            className="h-4 w-4 text-green-600 flex-shrink-0"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <span className="text-gray-700 text-sm">{test?.name}</span>
                                </li>
                            ))}
                        </ul>

                        {tests?.length > 3 && (
                            <button
                                // onClick={() => setShowAllTests(prev => !prev)}
                                className="mt-2 text-xs font-semibold text-primary hover:text-primary-dark flex items-center cursor-pointer"
                            >
                                {showAllTests ? (
                                    <>
                                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
                                        </svg>
                                        Show Less
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                                        </svg>
                                        +{tests.length - 3} More Tests
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </Link>

                {/* Order Button */}
                <button
                    onClick={async () => await handleOrderNow()}
                    className="w-full py-2.5 cursor-pointer bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary  text-white font-semibold rounded-lg transition-all duration-300 mt-auto flex items-center justify-center shadow-md hover:shadow-lg"
                >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Order Now
                </button>
            </div>
        </div>
    );
};

export default PackageCard;