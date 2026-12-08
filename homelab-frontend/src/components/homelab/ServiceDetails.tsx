// components/ServiceDetails.tsx
'use client';

import Image from 'next/image';
import { FaClock, FaStar, FaBookmark, FaCheck } from 'react-icons/fa';
import { useCart } from '@/providers/CartProvider';
import { toast } from 'react-toastify';
import toastError from '@/helpers/toastError';
import Link from 'next/link';
import calculatePercentageToAmount from '@/helpers/calculatePercentageToAmount';
import NeedHelpBooking from './NeedHelpBooking';
import FAQComponent from './Faq';
import ServiceCard from './ServiceCard';
import { Swiper, SwiperSlide } from "swiper/react"
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { Navigation, Pagination } from 'swiper/modules'
import { FaAngleLeft, FaAngleRight, FaPlus } from 'react-icons/fa6';

interface ServiceDetailsProps {
    service: {
        _id: string;
        name: string;
        description: string;
        detailedDescription?: string;
        price: number;
        priceVariant: { code: string; hospital: string; price: number, discount: number }[];
        rating?: number;
        reviewCount?: number;
        bookCount: number;
        servicePeriod: number;
        sampleType?: string;
        preparation?: string;
    };
    hospitals: {
        _id: string;
        name: string;
        code: string;
        imgURL: string;
        address?: string;
        rating?: number;
    }[];
    relatedServices: any
}

export default function ServiceDetails({ service, hospitals, relatedServices }: ServiceDetailsProps) {
    const { addToCart, cartItems } = useCart();
    const isAdded = cartItems.some(item => item._id === service?._id);


    const handleAddToCart = () => {
        const cartItem = {
            _id: service?._id,
            name: service?.name,
            priceVariant: service?.priceVariant,
        };

        const added = addToCart(cartItem);

        if (added) {
            toast.success(`${service?.name} added to cart!`, {
                position: "top-right",
                autoClose: 1500,
            });
        } else {
            toastError(`${service?.name} is already in the cart`);
        }
    };

    const renderRatingStars = (rating: number = 0) => {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;

        return (
            <div className="flex items-center">
                {[...Array(5)].map((_, i) => {
                    if (i < fullStars) {
                        return <FaStar key={i} className="text-yellow-400" />;
                    } else if (hasHalfStar && i === fullStars) {
                        return <FaStar key={i} className="text-yellow-400 opacity-70" />;
                    } else {
                        return <FaStar key={i} className="text-gray-300" />;
                    }
                })}
                <span className="ml-2 text-gray-600">
                    {rating.toFixed(1)} {service?.reviewCount && `(${service?.reviewCount})`}
                </span>
            </div>
        );
    };

    return (
        <div className="bg-gray-50 pt-8">
            <div className="container mx-auto px-4">
                {/* Breadcrumb */}
                <nav className="mb-6 text-sm">
                    <ol className="flex space-x-2 text-nowrap overflow-auto">
                        <li><Link href={'/'}>Home</Link></li>
                        <li>&gt;</li>
                        <li><Link href={'/diagnostic'}>Tests </Link></li>
                        <li>&gt;</li>
                        <li className="font-medium">{service?.name}</li>
                    </ol>
                </nav>

                {
                    service?.name ?
                        (
                            <div className="bg-white sm:rounded-xl sm:shadow-md overflow-hidden sm:mx-auto -mx-4">
                                <div className="grid grid-cols-1 lg:grid-cols-3 md:gap-8 gap-4 md:p-6 p-4">
                                    {/* Left Column - Service Info */}
                                    <div className="lg:col-span-2">
                                        <h1 className="md:text-3xl text-xl font-bold text-gray-800 mb-4">{service?.name}</h1>

                                        <div className="flex items-center mb-6">
                                            {renderRatingStars(service?.rating)}
                                            <span className="mx-4 text-gray-300">|</span>
                                            <div className="flex items-center text-gray-600">
                                                <FaBookmark className="mr-2" />
                                                <span>Booked {service?.bookCount} times</span>
                                            </div>
                                        </div>

                                        <div className="prose max-w-none !leading-normal">
                                            <h2 className="md:text-xl text-lg font-semibold mb-3 flex items-center gap-2 justify-between">
                                                <span>Test Overview</span>
                                                {/* Shortened home collection text */}
                                                <span className="inline-flex items-center bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded whitespace-nowrap">
                                                    <FaCheck className="mr-1" /> Home Collection
                                                </span>
                                            </h2>
                                            <p className="text-gray-700">{service?.description}</p>

                                            <div className="grid grid-cols-2 md:gap-4 gap-3 md:mt-6 mt-4">
                                                {service?.sampleType && (
                                                    <div className="bg-gray-50 p-4 rounded-lg">
                                                        <h4 className="font-medium mb-1 mt-0">Sample Type</h4>
                                                        <p>{service?.sampleType}</p>
                                                    </div>
                                                )}


                                                <div className="bg-gray-50 p-4 rounded-lg">
                                                    <h4 className="font-medium mb-1 mt-0">Report Time</h4>
                                                    <div className="flex items-center">
                                                        <FaClock className="mr-2 text-primary" />
                                                        <span>
                                                            {service?.servicePeriod < 4
                                                                ? `${service?.servicePeriod * 24} hours`
                                                                : `${service?.servicePeriod} days`}
                                                        </span>
                                                    </div>
                                                </div>

                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Column - Booking Card */}
                                    <div className="lg:col-span-1">
                                        <div className="sticky top-6 border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                                            <div className="bg-gray-100 md:p-4 p-3">
                                                <h2 className="text-xl font-bold">Test Price</h2>
                                            </div>

                                            <div className="md:p-5 p-4">
                                                <div className="mb-6">
                                                    <h3 className="font-medium mb-3 text-gray-700">Compare available hospital price</h3>
                                                    <div className="md:space-y-3 space-y-2 md:max-h-64 max-h-56 overflow-auto">
                                                        {service?.priceVariant
                                                            ?.slice()
                                                            .sort((a, b) => {
                                                                const finalA = a.price - calculatePercentageToAmount(a.discount || 0, a.price);
                                                                const finalB = b.price - calculatePercentageToAmount(b.discount || 0, b.price);
                                                                return finalA - finalB;
                                                            })
                                                            .map((variant, idx) => {
                                                                const hospital = hospitals.find(h => h.code === variant?.code);
                                                                return (
                                                                    <div
                                                                        key={idx}
                                                                        className={`border rounded-lg px-3 md:py-3 py-2 transition-all border-gray-200 hover:border-gray-300`}
                                                                    >
                                                                        <div className="flex justify-between items-center">
                                                                            <div className="flex items-center">
                                                                                {hospital?.imgURL ? (
                                                                                    <div className="relative md:w-12 w-8 md:h-12 h-8 md:mr-3 mr-1.5">
                                                                                        <Image
                                                                                            src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${hospital.imgURL}`}
                                                                                            alt={hospital.name}
                                                                                            fill
                                                                                            className="rounded-md object-contain"
                                                                                        />
                                                                                    </div>
                                                                                ) : (
                                                                                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12 mr-3" />
                                                                                )}
                                                                                <div>
                                                                                    <h4 className="font-medium text-sm leading-tight">{hospital?.name || variant?.hospital}</h4>
                                                                                </div>
                                                                            </div>
                                                                            <div className="text-right pl-2">
                                                                                <div className="font-bold md:text-xl text-base text-primary">
                                                                                    ৳{variant?.price - calculatePercentageToAmount((variant?.discount || 0), variant?.price)}
                                                                                </div>
                                                                                {(variant?.discount || 0) && (variant?.discount || 0) > 0 ? (
                                                                                    <div className="text-xs text-gray-400 font-medium flex items-center justify-end gap-1 text-nowrap">
                                                                                        <span className="line-through">৳{variant?.price}</span>
                                                                                        <span className="text-green-600">
                                                                                            • Save ৳{calculatePercentageToAmount((variant?.discount || 0), variant?.price)}
                                                                                        </span>
                                                                                    </div>
                                                                                ) : ''}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                    </div>

                                                </div>


                                                <button
                                                    onClick={handleAddToCart}
                                                    disabled={isAdded}
                                                    className={`w-full py-3 rounded-lg font-bold text-white transition ${isAdded
                                                        ? 'bg-green-500 cursor-not-allowed'
                                                        : 'bg-gradient-to-r from-primary to-primary-dark hover:opacity-90 cursor-pointer'
                                                        }`}
                                                >
                                                    {isAdded ? (
                                                        <span className="flex items-center justify-center">
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                            </svg>
                                                            Added to Cart
                                                        </span>
                                                    ) : (
                                                        <div className='flex justify-center items-center gap-2'>
                                                            <FaPlus className='text-base' /> Add to Cart
                                                        </div>
                                                    )}
                                                </button>

                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                        :
                        (
                            <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <h3 className="mt-2 text-lg font-medium text-gray-900">No services found</h3>
                                <p className="mt-1 text-gray-500">Try adjusting your filters to find what you're looking for.</p>
                            </div>
                        )
                }


                {/* Related Services Section */}
                <div className="md:mt-12 mt-8">
                    <h2 className="md:text-2xl text-xl font-bold md:mb-6 mb-4">Recommended for you</h2>
                    {/* You would implement this with your existing ServiceCard components */}
                    <div className='relative mx-auto'>
                        <Swiper
                            slidesPerView={1.4}
                            centeredSlides={false}
                            spaceBetween={16}
                            pagination={false}
                            navigation={{
                                nextEl: '.swiper-navigation-next',
                                prevEl: '.swiper-navigaion-prev',
                            }}
                            breakpoints={{
                                640: {
                                    slidesPerView: 2.4,
                                    spaceBetween: 20,
                                    centeredSlides: false
                                },
                                1024: {
                                    slidesPerView: 3.4,
                                    spaceBetween: 20,
                                    centeredSlides: false,
                                    pagination: {
                                        clickable: true,
                                        dynamicBullets: true, // Optional: makes bullets slightly dynamic
                                        el: '.swiper-pagination', // Ensure this matches your CSS selector
                                    },
                                },
                            }}
                            modules={[Pagination, Navigation]}
                            className="mySwiper"
                            style={{ paddingBottom: '20px' }} // Add padding at the bottom
                            loop={true}
                        >
                            {relatedServices.map((service: any) => (
                                <SwiperSlide>
                                    <ServiceCard key={service?._id} service={service} hospitals={hospitals} />
                                </SwiperSlide>
                            ))}
                            {/* Optional: Add a custom pagination container */}
                            <div className="swiper-pagination"></div>
                        </Swiper>

                        {/* Navigation Arrows */}
                        <div className="absolute inset-0 items-center justify-between md:px-0 md:-mx-4 px-2 z-50 pointer-events-none md:flex hidden">
                            <button
                                className="swiper-navigaion-prev bg-primary/80 hover:bg-primary text-white p-2 rounded-full shadow-lg pointer-events-auto inline-block cursor-pointer disabled:cursor-auto disabled:hover:bg-primary/80"
                                aria-label="Previous slide"
                            >
                                <FaAngleLeft className="text-xl" />
                            </button>
                            <button
                                className="swiper-navigation-next bg-primary/80 hover:bg-primary text-white p-2 rounded-full shadow-lg pointer-events-auto inline-block cursor-pointer disabled:cursor-auto disabled:hover:bg-primary/80"
                                aria-label="Next slide"
                            >
                                <FaAngleRight className="text-xl" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* need help booking */}
                <div className='md:rounded-lg overflow-hidden my-8 md:mx-0 -mx-4'>
                    <NeedHelpBooking />
                </div>
            </div>
            <FAQComponent />
        </div>
    );
}