'use client';

import toastError from '@/helpers/toastError';
import { useCart } from '@/providers/CartProvider';
import Image from 'next/image';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { Swiper, SwiperSlide } from "swiper/react"
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { Autoplay, FreeMode, Pagination } from 'swiper/modules'
import { FaStar } from 'react-icons/fa6';
import Link from 'next/link';

interface ServiceCardProps {
    service: {
        _id: any;
        name: string;
        description: string;
        price: number;
        priceVariant: { code: string, hospital: string, price: number, discount: number }[];
        rating?: number; // Added rating property
        reviewCount?: number; // Added review count
        bookCount: number;
        servicePeriod: number;
        slug: string;
    };
    hospitals: any;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service, hospitals }) => {
    const { addToCart, cartItems, clearSelectedPackage, clearSelectedHospital } = useCart();
    const [isAdded, setIsAdded] = useState(false);
    const descriptionRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        const exists = cartItems.some((item) => item._id === service?._id);
        setIsAdded(exists);
    }, [cartItems, service?._id]);

    const handleAddToCart = () => {
        const cartItem = {
            _id: service?._id,
            name: service?.name,
            priceVariant: service?.priceVariant
        };

        const added = addToCart(cartItem);

        if (added) {
            toast.success(`${service?.name} added to cart!`, {
                position: "top-right",
                autoClose: 1500,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "colored",
            });
            setIsAdded(true);
            clearSelectedPackage();
            clearSelectedHospital();
        } else {
            toastError(`${service?.name} is already in the cart`);
        }
    };


    // Function to render star ratings
    const renderRatingStars = () => {
        const rating = service.rating ?? 0;
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        // If rating is undefined, show 5 empty stars
        const showEmptyStars = service.rating === undefined;

        return (
            <div className="flex items-center">
                {showEmptyStars ? (
                    // Show 5 empty gray stars when rating is undefined
                    [...Array(5)].map((_, i) => (
                        <svg key={`empty-${i}`} className="w-3.5 h-3.5 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                    ))
                ) : (
                    // Show normal star rating
                    <>
                        {[...Array(fullStars)].map((_, i) => (
                            <svg key={`full-${i}`} className="w-3.5 h-3.5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        ))}

                        {hasHalfStar && (
                            <svg key="half" className="w-3.5 h-3.5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                                    fill="url(#half-gradient)" />
                                <defs>
                                    <linearGradient id="half-gradient" x1="0" y1="0" x2="100%" y2="0">
                                        <stop offset="50%" stopColor="currentColor" />
                                        <stop offset="50%" stopColor="#D1D5DB" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        )}

                        {[...Array(emptyStars)].map((_, i) => (
                            <svg key={`empty-${i}`} className="w-3.5 h-3.5 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        ))}
                    </>
                )}

                {/* Always show rating number except when rating is undefined */}
                {service.rating !== undefined && (
                    <span className="text-xs text-gray-500 ml-1">
                        {service.rating.toFixed(1)}
                        {service.reviewCount ? ` (${service.reviewCount})` : ''}
                    </span>
                )}
            </div>
        );
    };

    const sortedPriceVariants = [...(service?.priceVariant ?? [])].sort((a, b) => {
        const discountA = a?.discount ?? 0; // default to 0 if not available
        const discountB = b?.discount ?? 0;

        const finalA = (a?.price ?? 0) - ((a?.price ?? 0) * discountA) / 100;
        const finalB = (b?.price ?? 0) - ((b?.price ?? 0) * discountB) / 100;

        return finalA - finalB; // ascending (lowest first)
    });

    // Pick the cheapest one
    const cheapest = sortedPriceVariants[0];

    return (
        <div
            className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col h-full"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div className="sm:p-4 px-3 p-3 sm:pb-3 flex-1 flex flex-col justify-between">
                <Link href={`/diagnostic/${service?.slug}`} className='block'>
                    <div className="flex-1">
                        <h3 className="text-gray-800 xl:font-bold font-semibold 2xl:text-base text-sm mb-1 line-clamp-2 leading-tight" title={service?.name}>
                            {service?.name}
                        </h3>

                        {/* Always show ratings display */}
                        <div className="mb-1.5">
                            {renderRatingStars()}
                        </div>

                        <div className="mb-1 md:block hidden">
                            <p
                                ref={descriptionRef}
                                className={`text-gray-600 2xl:text-sm text-[13px] line-clamp-2 leading-tight transition-all duration-200 cursor-pointer`}
                            >
                                {service?.description}
                            </p>
                        </div>
                    </div>
                </Link>

                <div>
                    <Link href={`/diagnostic/${service?.slug}`}>
                        <div className='pt-2'>
                            <Swiper
                                slidesPerView={3.2}
                                freeMode={true}
                                speed={8000}
                                autoplay={{
                                    delay: 0,
                                    disableOnInteraction: false,
                                    pauseOnMouseEnter: true,
                                    waitForTransition: false
                                }}
                                loop={true}
                                spaceBetween={6}
                                modules={[Autoplay, FreeMode]}
                                className="mySwiper"
                                breakpoints={{
                                    1024: {
                                        slidesPerView: 4.2,
                                        spaceBetween: 8
                                    }
                                }}
                            >
                                {
                                    hospitals.filter((hospital: any) =>
                                        service?.priceVariant?.some((variant) =>
                                            String(variant.code) === String(hospital.code)
                                        )
                                    ).map((item: any) => (
                                        <SwiperSlide key={item?._id}>
                                            <div key={item?._id} className='border border-gray-300 rounded w-full h-8 p-1 mx-auto text-center shadow' title={item?.name}>
                                                <Image src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${item?.imgURL}`} fill alt={item?.name} className='object-contain' />
                                            </div>
                                        </SwiperSlide>
                                    ))
                                }
                            </Swiper>
                        </div>

                        <div className='mt-1.5 pt-1 border-t border-gray-100 flex flex-col 2xl:gap-1 gap-0.5'>
                            <div className="flex items-center gap-1">
                                <svg className='w-4 h-4' viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><mask id="mask0_3066_1658" maskUnits="userSpaceOnUse" x="0" y="0" width="28" height="28"><rect width="24" height="24" fill="#D9D9D9"></rect></mask><g mask="url(#mask0_3066_1658)"><path d="M15 20C12.7667 20 10.875 19.225 9.325 17.675C7.775 16.125 7 14.2333 7 12C7 9.78333 7.775 7.89583 9.325 6.3375C10.875 4.77917 12.7667 4 15 4C17.2167 4 19.1042 4.77917 20.6625 6.3375C22.2208 7.89583 23 9.78333 23 12C23 14.2333 22.2208 16.125 20.6625 17.675C19.1042 19.225 17.2167 20 15 20ZM16 11.6V9C16 8.71667 15.9042 8.47917 15.7125 8.2875C15.5208 8.09583 15.2833 8 15 8C14.7167 8 14.4792 8.09583 14.2875 8.2875C14.0958 8.47917 14 8.71667 14 9V12.025C14 12.1583 14.0292 12.2875 14.0875 12.4125C14.1458 12.5375 14.2167 12.6417 14.3 12.725L16.575 15C16.775 15.2 17.0125 15.3 17.2875 15.3C17.5625 15.3 17.8 15.2 18 15C18.2 14.8 18.3 14.5625 18.3 14.2875C18.3 14.0125 18.2 13.775 18 13.575L16 11.6ZM3 9C2.71667 9 2.47917 8.90417 2.2875 8.7125C2.09583 8.52083 2 8.28333 2 8C2 7.71667 2.09583 7.47917 2.2875 7.2875C2.47917 7.09583 2.71667 7 3 7H5C5.28333 7 5.52083 7.09583 5.7125 7.2875C5.90417 7.47917 6 7.71667 6 8C6 8.28333 5.90417 8.52083 5.7125 8.7125C5.52083 8.90417 5.28333 9 5 9H3ZM2 13C1.71667 13 1.47917 12.9042 1.2875 12.7125C1.09583 12.5208 1 12.2833 1 12C1 11.7167 1.09583 11.4792 1.2875 11.2875C1.47917 11.0958 1.71667 11 2 11H5C5.28333 11 5.52083 11.0958 5.7125 11.2875C5.90417 11.4792 6 11.7167 6 12C6 12.2833 5.90417 12.5208 5.7125 12.7125C5.52083 12.9042 5.28333 13 5 13H2ZM3 17C2.71667 17 2.47917 16.9042 2.2875 16.7125C2.09583 16.5208 2 16.2833 2 16C2 15.7167 2.09583 15.4792 2.2875 15.2875C2.47917 15.0958 2.71667 15 3 15H5C5.28333 15 5.52083 15.0958 5.7125 15.2875C5.90417 15.4792 6 15.7167 6 16C6 16.2833 5.90417 16.5208 5.7125 16.7125C5.52083 16.9042 5.28333 17 5 17H3Z" fill="#718096"></path></g></svg>
                                <p className="text-[#718096] font-medium 2xl:text-xs text-[11px]">Report in {service?.servicePeriod < 4 ? `${Number(service?.servicePeriod || 1) * 24} hours` : `${service?.servicePeriod || 1} days`} </p>
                            </div>


                            <div className="flex items-center  gap-1">
                                <FaStar className='w-4 h-4 text-yellow-400' />
                                <p className="text-[#718096] font-medium 2xl:text-xs text-[11px]">Booked {service?.bookCount || 0} times</p>
                            </div>
                        </div>
                    </Link>

                    <div className='mt-1.5 pt-1 border-t border-gray-100 bg-primary/10 sm:-mx-4 -mx-3 sm:px-4 px-3 sm:-mb-4 -mb-3 sm:pb-4 pb-3'>

                        <div className="flex flex-col md:flex-row md:gap-4 gap-2 w-full items-end justify-between">
                            {/* <div>
                                <span className="text-xs text-gray-500 mb-1 leading-tight">From <span className='line-through text-sm'>{service?.priceVariant?.[0]?.discount > 0 ? service?.priceVariant?.[0]?.discount : ''}</span></span>
                                <p className="text-primary-dark font-bold 2xl:text-lg md:text-base text-sm  text-nowrap leading-tight">
                                    ৳  {service?.priceVariant?.[0]?.price ?? 'N/A'}
                                </p>
                            </div> */}



                            <div className='flex md:flex-col flex-row justify-between w-full md:mt-0 mt-1'>
                                <span className="text-xs text-gray-500 mb-1 leading-tight text-nowrap flex items-center gap-1">
                                    From{" "}
                                    <span className="line-through text-sm md:block hidden">
                                        {cheapest?.discount > 0 ? `৳ ${cheapest?.price}` : ""}
                                    </span>
                                </span>
                                <p className="text-primary-dark font-bold 2xl:text-lg md:text-base text-sm text-nowrap leading-tight">
                                    <span className="line-through text-xs text-gray-500 font-medium inline-block md:hidden">
                                        {cheapest?.discount > 0 ? `৳ ${cheapest?.price}` : ""}
                                    </span> ৳{cheapest ? (cheapest?.price - (cheapest?.price * cheapest?.discount || 0) / 100).toFixed() : "N/A"}
                                </p>
                            </div>

                            <div className='md:max-w-1/2 w-full'>
                                <button
                                    onClick={handleAddToCart}
                                    disabled={isAdded}
                                    className={`
                           w-full  whitespace-nowrap py-2 md:px-2 px-1.5 rounded-lg transition-all duration-300 flex items-center justify-center font-medium text-sm
                            ${isAdded
                                            ? 'bg-green-500 text-white cursor-not-allowed'
                                            : 'bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white shadow-md hover:shadow-lg cursor-pointer'
                                        }
                            ${isHovered && !isAdded ? 'scale-[1.02]' : ''}
                        `}
                                >
                                    {isAdded ? (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-0" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                            Added
                                        </>
                                    ) : (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                            </svg>
                                            Add
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ServiceCard;

