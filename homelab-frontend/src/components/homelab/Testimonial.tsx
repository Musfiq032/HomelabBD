"use client";

import React from 'react'
import { Swiper, SwiperSlide } from "swiper/react"
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { Pagination } from 'swiper/modules'

// Helper function to get initials
const getInitials = (name: string) => {
    return name.split(' ')
        .map(part => part[0])
        .join('')
        .toUpperCase();
};

export default function Testimonial({ testimonials }: { testimonials: { name: string, comment: string, rating: number }[] }) {
    return (
        <section className="md:py-16 py-8 bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="container mx-auto px-4">
                <div className="text-center md:mb-12 mb-8">
                    <h2 className="md:text-3xl text-xl font-bold md:mb-4 mb-1 text-gray-900">What Our <span className='text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary'>Patients</span> Say</h2>
                    <p className="md:text-lg text-sm text-gray-600 max-w-2xl mx-auto">
                        Trusted by thousands of patients across Bangladesh
                    </p>
                </div>

                <Swiper
                    slidesPerView={1.2}
                    centeredSlides={false}
                    spaceBetween={20}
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
                            slidesPerView: 3,
                            spaceBetween: 24,
                            centeredSlides: false
                        },
                    }}
                    modules={[Pagination]}
                    className="mySwiper"
                    style={{ paddingBottom: '40px' }} // Add padding at the bottom
                >
                    {testimonials.map((testimonial, index) => (
                        <SwiperSlide key={index}>
                            <div
                                className="bg-white lg:px-6 px-4 py-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex flex-col h-full border border-gray-100"
                            >
                                {/* User info at top */}
                                <div className="flex items-start lg:mb-5 mb-3">
                                    {/* Initials avatar */}
                                    <div className="flex-shrink-0 lg:w-14 w-10 lg:h-14 h-10 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center lg:mr-4 mr-3 shadow-sm">
                                        <span className="text-primary-dark font-bold lg:text-lg text-base">
                                            {getInitials(testimonial.name)}
                                        </span>
                                    </div>

                                    <div className="flex-grow">
                                        <div className="flex justify-between items-start">
                                            <h4 className="font-bold text-gray-800 lg:text-base text-sm">{testimonial.name}</h4>
                                            <div className="flex text-yellow-400">
                                                {[...Array(5)].map((_, i) => (
                                                    <svg
                                                        key={i}
                                                        className={`w-4 h-4 ${i < Math.floor(testimonial.rating) ? 'fill-current' : 'fill-gray-300'}`}
                                                        viewBox="0 0 24 24"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                    >
                                                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                                                    </svg>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="md:mt-1 text-sm text-primary-dark font-medium">
                                            {testimonial.rating} out of 5
                                        </div>
                                    </div>
                                </div>

                                {/* Testimonial text */}
                                <div className="relative flex-grow">
                                    <svg
                                        className="absolute top-0 left-0 text-blue-100 lg:w-6 w-4 lg:h-6 h-4"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                                    </svg>
                                    <p className="text-gray-600 lg:pl-8 pl-6 line-clamp-4 lg:text-base text-sm">
                                        {testimonial.comment}
                                    </p>
                                </div>
                            </div>
                        </SwiperSlide>
                    ))}
                    {/* Optional: Add a custom pagination container */}
                    <div className="swiper-pagination"></div>
                </Swiper>

            </div>
        </section>
    )
}
