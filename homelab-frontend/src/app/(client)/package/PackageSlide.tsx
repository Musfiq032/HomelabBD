"use client"

import PackageCard from '@/components/homelab/PackageCard'
import { convertPackages } from '@/helpers/convertPackages'
import React, { useRef, useEffect, useState } from 'react'
import { Swiper, SwiperSlide } from "swiper/react"
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { Autoplay, Navigation, Pagination } from 'swiper/modules'

export default function PackageSlide({ packages, title }: { packages: any, title: any }) {
    const navigationPrevRef = useRef<HTMLButtonElement>(null);
    const navigationNextRef = useRef<HTMLButtonElement>(null);
    const [swiperInstance, setSwiperInstance] = useState<any>(null);
    const [isBeginning, setIsBeginning] = useState(true);
    const [isEnd, setIsEnd] = useState(false);


    // Update button states based on swiper position
    const updateNavigation = (swiper: any) => {
        setIsBeginning(swiper.isBeginning);
        setIsEnd(swiper.isEnd);
    };

    useEffect(() => {
        if (swiperInstance) {
            // Add event listeners for swiper events
            swiperInstance.on('slideChange', () => updateNavigation(swiperInstance));
            swiperInstance.on('init', () => {
                updateNavigation(swiperInstance);
            });

            // Initial update
            updateNavigation(swiperInstance);
        }
    }, [swiperInstance]);


    return (
        <div className='mb-4 relative'>
            <div className='flex items-center justify-between mb-4 border-b border-b-primary/30 pb-2'>
                <h2 className='text-xl font-semibold flex items-center text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary'>
                    <span className="w-2 h-6 bg-primary mr-2 rounded-full"></span>
                    {title || 'Packages'}
                </h2>

                {/* Custom Navigation Arrows with better mobile support */}
                <div className="flex space-x-2">
                    <button
                        ref={navigationPrevRef}
                        className={`rounded-full lg:w-10 w-8 lg:h-10 h-8 flex items-center justify-center border transition-colors duration-200
                            ${isBeginning
                                ? 'border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'border-primary bg-primary text-white hover:bg-primary-dark cursor-pointer'
                            }`}
                        aria-label="Previous slide"
                        disabled={isBeginning}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <button
                        ref={navigationNextRef}
                        className={`rounded-full lg:w-10 w-8 lg:h-10 h-8 flex items-center justify-center border transition-colors duration-200
                            ${isEnd
                                ? 'border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'border-primary bg-primary text-white hover:bg-primary-dark cursor-pointer'
                            }`}
                        aria-label="Next slide"
                        disabled={isEnd}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>
            </div>
            <Swiper
                autoHeight={true}
                slidesPerView={1.2}
                centeredSlides={false}
                spaceBetween={16}
                navigation={{
                    prevEl: navigationPrevRef.current,
                    nextEl: navigationNextRef.current,
                }}
                onSwiper={(swiper) => {
                    setSwiperInstance(swiper);
                    // Manually set navigation elements after swiper initialization
                    setTimeout(() => {
                        if (
                            navigationPrevRef.current &&
                            navigationNextRef.current &&
                            swiper.params.navigation &&
                            typeof swiper.params.navigation === 'object'
                        ) {
                            (swiper.params.navigation as any).prevEl = navigationPrevRef.current;
                            (swiper.params.navigation as any).nextEl = navigationNextRef.current;
                            swiper.navigation.init();
                            swiper.navigation.update();
                        }
                    }, 100);
                }}
                onInit={(swiper) => {
                    updateNavigation(swiper);
                }}
                onSlideChange={(swiper) => {
                    updateNavigation(swiper);
                }}
                breakpoints={{
                    640: { slidesPerView: 2.2, spaceBetween: 16 },
                    1024: { slidesPerView: 3, spaceBetween: 16 },
                    1280: { slidesPerView: 4, spaceBetween: 16 },
                }}
                modules={[Pagination, Navigation, Autoplay]}
                className="mySwiper"
                style={{ paddingBottom: '40px' }}
                // Enable touch for mobile devices
                touchEventsTarget="container"
                simulateTouch={true}
                allowTouchMove={true}
            >
                {convertPackages(packages).map((pkg: any) => (
                    <SwiperSlide key={pkg?._id}>
                        <PackageCard key={pkg._id} {...pkg} />
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    )
}