"use client";

import React from 'react'
import PackageCard from './PackageCard'
import Link from 'next/link'
import { Swiper, SwiperSlide } from "swiper/react"
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { Pagination } from 'swiper/modules'

export default function PackageSection({ packages }: { packages: any[] }) {
    return (
        <section className="md:py-16 py-8 bg-gray-100">
            <div className="container mx-auto px-4">

                <div className="md:text-center md:mb-16 mb-8 flex md:block items-center justify-between">
                    <div>
                        <h1 className="text-lg md:text-4xl font-bold text-gray-700 md:mb-4">
                            Popular Test <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary">Packages</span>
                        </h1>
                        <p className="md:block hidden text-lg text-gray-600 max-w-3xl mx-auto">
                            Comprehensive health screening packages at affordable prices.
                        </p>
                    </div>
                    <Link href={`/package`} className="bg-white text-primary-dark font-medium py-0.5 px-2 rounded border border-primary-dark hover:bg-blue-50 transition-colors duration-300 md:hidden inline-block">
                        View All
                    </Link>
                </div>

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
                    loop={true}
                >
                    {packages.map((pkg: any) => (
                        <SwiperSlide key={pkg?._id}>
                            <PackageCard key={pkg._id} {...pkg} />
                        </SwiperSlide>
                    ))}
                    {/* Optional: Add a custom pagination container */}
                    <div className="swiper-pagination"></div>
                </Swiper>

                <div className="md:mt-8 mt-4 text-center md:block hidden">
                    <Link href="/package" className="inline-flex items-center border-primary px-4 py-3 border-2 rounded-lg text-primary font-bold hover:text-primary-dark transition-colors duration-300">
                        View All Packages
                        <svg className="ml-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </Link>
                </div>
            </div>
        </section>
    )
}
