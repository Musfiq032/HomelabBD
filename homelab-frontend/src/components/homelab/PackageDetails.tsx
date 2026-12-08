// components/PackageDetails.tsx
'use client';

import { useCart } from '@/providers/CartProvider';
import { getAllHospitals } from '@/api-services/hospital/getAllHospitals';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FaCheck, FaClock, FaHospital } from 'react-icons/fa';
import Link from 'next/link';
import { Swiper, SwiperSlide } from "swiper/react"
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { Pagination } from 'swiper/modules'
import NeedHelpBooking from './NeedHelpBooking';
import PackageCard from './PackageCard';
import FAQComponent from './Faq';


const PackageDetails: React.FC<any> = ({ packageData, relatedPackages }) => {

    const [showAllTests, setShowAllTests] = useState(false);
    const router = useRouter();
    const { cartItems, setSelectedPackage, setSelectedHospital } = useCart();

    const hasDiscount = packageData?.originalPrice && packageData?.originalPrice > packageData?.price;
    const discountAmount = hasDiscount ? packageData?.originalPrice! - packageData?.price : 0;
    const discountPercent = hasDiscount
        ? Math.round((1 - packageData?.price / packageData?.originalPrice!) * 100)
        : 0;

    const handleOrderNow = async () => {
        if (cartItems.length) {
            toast.error('Sorry, you cannot order packages and tests at the same time.', {
                position: "top-right",
                autoClose: 1500,
                theme: "colored",
            });
            return;
        }

        setSelectedPackage(packageData);
        const result = await getAllHospitals(`code=${packageData?.hospital.code}&fields=name code _id imgURL address&limit=1`);
        setSelectedHospital(result?.data[0]);

        router.push(`/checkout`);
    };

    return (
        <div className="bg-gray-50 min-h-screen pt-8 md:mb-8">
            <div className="container mx-auto px-4">
                {/* Breadcrumb */}
                <nav className="mb-6 text-sm">
                    <ol className="flex space-x-2 text-nowrap overflow-auto">
                        <li><Link href={'/'}>Home</Link></li>
                        <li>&gt;</li>
                        <li><Link href={'/package'}>Packages </Link></li>
                        <li>&gt;</li>
                        <li className="font-medium">{packageData?.name}</li>
                    </ol>
                </nav>

                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-3 md:gap-8 gap-5 md:p-6 p-4 ">
                        {/* Left Column - Package Info */}
                        <div className="lg:col-span-2">
                            <div className="h-32 w-full overflow-hidden mb-4 md:hidden block rounded">
                                <Image
                                    width={500}
                                    height={300}
                                    src={packageData?.image}
                                    alt={packageData?.name}
                                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                                />
                            </div>
                            <h1 className="md:text-3xl text-lg font-bold text-gray-800 mb-4">{packageData?.name}</h1>

                            <div className="flex flex-wrap items-center gap-4 md:mb-6 mb-4">
                                {hasDiscount && (
                                    <div className="bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                                        {discountPercent}% OFF
                                    </div>
                                )}

                                <div className="flex items-center text-gray-600">
                                    <FaHospital className="mr-2 text-primary" />
                                    <span>{packageData?.hospital?.name}</span>
                                </div>

                                {packageData?.servicePeriod && (
                                    <div className="flex items-center text-gray-600">
                                        <FaClock className="mr-2 text-primary" />
                                        <span>
                                            Report in {packageData?.servicePeriod < 4
                                                ? `${packageData?.servicePeriod * 24} hours`
                                                : `${packageData?.servicePeriod} days`}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="md:mb-8 mb-4">
                                <p className="text-gray-700 mb-6 !leading-normal prose max-w-none">{packageData?.description}</p>

                                <div className="md:mb-8 mb-4">
                                    <h2 className="md:text-xl text-base font-semibold mb-4">Test's Included</h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 md:gap-4 gap-1">
                                        {packageData?.tests?.slice(0, showAllTests ? packageData?.tests?.length : 8).map((test: any, index: any) => (
                                            <div key={index} className="flex items-start md:px-3 md:py-3 px-2 py-1 bg-gray-50 rounded-lg">
                                                <div className="bg-green-100 p-1 rounded-full mr-3 flex-shrink-0">
                                                    <FaCheck className="h-4 w-4 text-green-600" />
                                                </div>
                                                <div>
                                                    <h4 className="font-medium text-gray-800">{test.name}</h4>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {packageData?.tests?.length > 8 && (
                                        <button
                                            onClick={() => setShowAllTests(!showAllTests)}
                                            className="mt-4 w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
                                        >
                                            {showAllTests ? 'Show Less' : `Show All ${packageData?.tests?.length} Tests`}
                                        </button>
                                    )}
                                </div>

                                {packageData?.requirements && packageData?.requirements.length > 0 && (
                                    <div className="mb-8">
                                        <h2 className="text-xl font-semibold mb-3">Requirements</h2>
                                        <ul className="list-disc pl-5 space-y-2">
                                            {packageData?.requirements.map((req: any, i: any) => (
                                                <li key={i} className="text-gray-700">{req}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column - Booking Card */}
                        <div className="lg:col-span-1">
                            <div className="sticky top-6 border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                                <div className="bg-gray-100 p-4">
                                    <h2 className="text-xl font-bold">Package Details</h2>
                                </div>

                                <div className="md:p-5 p-4">
                                    <div className="md:mb-6 mb-4">
                                        <div className="flex items-center mb-4">
                                            <div className="relative">
                                                <Image
                                                    width={48}
                                                    height={48}
                                                    src={packageData?.hospital.imgURL}
                                                    alt={packageData?.hospital.name}
                                                    className="md:w-12 w-8 md:h-12 h-8 rounded-full object-cover border-2 border-white shadow"
                                                />
                                                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                                            </div>
                                            <div className="ml-3">
                                                <h3 className="font-bold">{packageData?.hospital.name}</h3>
                                                {packageData?.hospital.address && (
                                                    <p className="text-sm text-gray-600">{packageData?.hospital.address}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h3 className="font-medium mb-2">Package Includes:</h3>
                                            <ul className="space-y-1 text-sm">
                                                <li className="flex items-center">
                                                    <FaCheck className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                                                    <span>{packageData?.tests?.length} diagnostic tests</span>
                                                </li>
                                                <li className="flex items-center">
                                                    <FaCheck className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                                                    <span>Home sample collection</span>
                                                </li>
                                                <li className="flex items-center">
                                                    <FaCheck className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                                                    <span>Online report delivery</span>
                                                </li>
                                                <li className="flex items-center">
                                                    <FaCheck className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                                                    <span>Hard copy report (if required)</span>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center mb-6">
                                        <span className="text-gray-600">Total Price</span>
                                        <div className="flex items-baseline">
                                            {hasDiscount && (
                                                <span className="text-gray-400 line-through mr-2">
                                                    ৳{packageData?.originalPrice?.toLocaleString()}
                                                </span>
                                            )}
                                            <span className="text-2xl font-bold text-primary">
                                                ৳{packageData?.price.toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    {hasDiscount && (
                                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
                                            <div className="flex items-center">
                                                <svg className="w-5 h-5 text-yellow-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clipRule="evenodd" />
                                                    <path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z" />
                                                </svg>
                                                <span className="font-medium">You save ৳{discountAmount.toLocaleString()}</span>
                                            </div>
                                        </div>
                                    )}

                                    <button
                                        onClick={handleOrderNow}
                                        className="w-full py-3 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center cursor-pointer"
                                    >
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                        Order Now
                                    </button>

                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Benefits Section */}
                <div className="mt-8 bg-white rounded-xl shadow-md md:p-6 p-4">
                    <h2 className="md:text-2xl text-lg font-bold mb-4">Why Choose This Package</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 md:gap-6 gap-4">
                        <div className="bg-blue-50 md:p-5 p-4 rounded-lg">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                            <h3 className="font-bold md:text-lg text-sm mb-2">Comprehensive Health Check</h3>
                            <p className="text-gray-600">Covers all essential tests to give you a complete picture of your health status.</p>
                        </div>

                        <div className="bg-green-50 p-5 rounded-lg">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mb-3">
                                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="font-bold md:text-lg text-sm mb-2">Home Sample Collection</h3>
                            <p className="text-gray-600">Our trained phlebotomist will collect samples from your home at your convenience.</p>
                        </div>

                        <div className="bg-purple-50 p-5 rounded-lg">
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h3 className="font-bold md:text-lg text-sm mb-2">Digital Report Delivery</h3>
                            <p className="text-gray-600">Get your reports securely online with expert interpretation of results.</p>
                        </div>
                    </div>
                </div>

                {/* Related Services Section */}
                {
                    relatedPackages?.length > 0 ?
                        (<div className="md:mt-12 mt-8">
                            <h2 className="md:text-2xl text-xl font-bold md:mb-6 mb-4">Recommended for you</h2>

                            <Swiper
                                slidesPerView={1.2}
                                centeredSlides={false}
                                spaceBetween={16}
                                pagination={{
                                    clickable: true,
                                    dynamicBullets: true, // Optional: makes bullets slightly dynamic
                                    el: '.swiper-pagination', // Ensure this matches your CSS selector
                                }}
                                breakpoints={{
                                    640: {
                                        slidesPerView: 2.2,
                                        spaceBetween: 20,
                                        centeredSlides: false
                                    },
                                    1024: {
                                        slidesPerView: 4,
                                        spaceBetween: 20,
                                        centeredSlides: false
                                    },
                                }}
                                modules={[Pagination]}
                                className="mySwiper"
                                style={{ paddingBottom: '40px' }} // Add padding at the bottom
                                loop={false}
                            >
                                {relatedPackages.map((pkg: any) => (
                                    <SwiperSlide key={pkg?._id}>
                                        <PackageCard key={pkg._id} {...pkg} />
                                    </SwiperSlide>
                                ))}
                                {/* Optional: Add a custom pagination container */}
                                <div className="swiper-pagination"></div>
                            </Swiper>
                        </div>) : ''
                }

                {/* need help booking */}
                <div className='md:rounded-lg overflow-hidden my-8 md:mx-0 -mx-4'>
                    <NeedHelpBooking />
                </div>
            </div>
            <FAQComponent />
        </div>
    );
};

export default PackageDetails;