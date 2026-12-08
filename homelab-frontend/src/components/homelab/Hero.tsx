'use client'

import React, { useRef, useState } from 'react'
import { FaCheckCircle, FaClock, FaPlay, FaAngleRight, FaAngleLeft, FaFacebookF, FaYoutube, FaWhatsapp, FaSyringe } from 'react-icons/fa'
import { Swiper, SwiperSlide } from "swiper/react"
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { Autoplay, Navigation, Pagination } from 'swiper/modules'
import Link from 'next/link'
import Image from 'next/image'

export default function Hero({ slides }: { slides?: any }) {
    const [showVideo, setShowVideo] = useState(false);
    const videoRef = useRef<HTMLIFrameElement>(null);

    const handleSlideChange = (swiper: any) => {
        if (swiper.activeIndex !== 0 && videoRef.current) {
            videoRef.current.contentWindow?.postMessage(
                '{"event":"command","func":"pauseVideo","args":""}',
                "*"
            );
        }
    };

    // Social media data
    const socialLinks = [
        { icon: <FaFacebookF />, url: "https://facebook.com/homelabbd", label: "Facebook" },
        { icon: <FaYoutube />, url: "https://www.youtube.com/@HomelabBD", label: "Youtube" },
        { icon: <FaWhatsapp />, url: "https://api.whatsapp.com/send?phone=8801337460997&text&context=Afcln-Jsixg0bw6bAih53x1j0sYHvpcCeqNR1y4ht12v9xxmgJpjRrasDcg4qxS4lL5nz-UULeMx5VllJXT_EuJgyL19dP7YJAxRDUouV-QAgEBzD7v90NPc12io8bTXCNYGVlVoB-k6vYC0ubK2C8sCBw", label: "Whatsapp" },
    ];

    return (
        <section className="py-4  2xl:py-16 md:py-8 bg-[url('/image/banner_bg.jpg')] bg-cover relative">
            <div className='bg-gradient-to-tr from-white/90 to-white/80 absolute top-0 left-0 w-full h-full'></div>
            {/* Video Modal */}
            {showVideo && (
                <div
                    className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4"
                    onClick={() => setShowVideo(false)}
                >
                    <div
                        className="relative w-full max-w-4xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="absolute -top-10 right-0 text-white text-3xl z-10 hover:text-gray-300 transition-colors"
                            onClick={() => setShowVideo(false)}
                            aria-label="Close video"
                        >
                            &times;
                        </button>
                        <div className="aspect-video bg-black">
                            <iframe
                                src="https://www.youtube.com/embed/16cUS5uc08o?si=KPqSRp5SAURQtFLQ?autoplay=1"
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                className="w-full h-full"
                            />
                        </div>
                    </div>
                </div>
            )}

            <div className="container mx-auto px-4 flex md:gap-y-8 gap-y-4 flex-col md:flex-row items-center relative z-10">
                {/* Text Content */}
                <div className="md:block hidden w-full lg:w-[45%] md:w-[50%] order-2 md:order-1 md:pr-8">
                    {/* Social Media Icons */}
                    <div className="flex gap-3 mb-4">
                        {socialLinks.map((social, index) => (
                            <Link
                                key={index}
                                href={social.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-8 h-8 shadow-sm rounded-full border border-gray-200 bg-gray-100 flex items-center justify-center text-primary hover:text-white hover:bg-primary transition-colors"
                                aria-label={social.label}
                            >
                                {social.icon}
                            </Link>
                        ))}
                    </div>

                    <h1 className="text-3xl lg:text-4xl xl:text-5xl font-bold mb-3 text-gray-900 leading-tight">
                        Diagnostic Service <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary">At Your Home</span>
                    </h1>
                    <p className="text-gray-600 mb-5 md:text-lg text-base max-w-md">
                        Professional sample collection with fast, accurate results delivered digitally and physically.
                    </p>

                    {/* CTA Buttons */}
                    <div className="md:flex hidden flex-row sm:flex-row gap-3 md:mb-6 items-center text-nowrap md:pr-10">
                        <Link href="/diagnostic" className="md:px-5 px-4 py-3 bg-gradient-to-r from-primary-dark to-primary text-white font-medium rounded-lg hover:from-primary hover:to-primary-dark transition flex items-center justify-center text-lg w-full">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Book Test
                        </Link>
                        <a href="tel:01337460997" className="md:px-5 px-4 py-3 border border-primary text-primary font-medium rounded-lg bg-white hover:from-primary-dark hover:to-primary hover:bg-gradient-to-r hover:text-white transition flex items-center justify-center text-lg w-full">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            Call To Order
                        </a>
                        <button onClick={() => setShowVideo(true)} className="relative w-12 h-12 lg:flex hidden items-center justify-center group" aria-label="Watch video">
                            <span className="absolute animate-ping inline-flex h-full w-full rounded-full bg-primary/40 opacity-75 group-hover:opacity-100"></span>
                            <span className="relative flex items-center justify-center w-12 h-12 bg-primary rounded-full text-white transition-all">
                                <FaPlay className="ml-1" />
                            </span>
                        </button>
                    </div>

                    {/* Divider - visible only on mobile */}
                    {/* <div className="md:hidden flex items-center justify-center w-full relative h-10">
                        <div className="text-gray-500 text-sm px-2 w-full">
                            <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" aria-hidden="true"></div>
                        </div>
                        <span className='px-3 bg-white rounded-full  z-10 text-center mx-auto absolute top-1/2 left-1/2 -translate-1/2'>or</span>

                    </div> */}


                    {/* Process */}
                    <div className="hidden lg:flex md:justify-start justify-center flex-wrap gap-4 xl:text-base text-sm">
                        <div className="flex items-center py-1.5 rounded-lg">
                            <FaClock className="text-blue-500 mr-1.5" />
                            <span>Book <span className='md:inline hidden'>Test</span></span>
                        </div>
                        <div className="flex items-center py-1.5 rounded-lg">
                            <FaSyringe className="text-red-500 mr-1.5" />
                            <span><span className='md:inline hidden'>Sample</span> Collection</span>
                        </div>
                        <div className="flex items-center py-1.5 rounded-lg">
                            <FaCheckCircle className="text-green-500 mr-1.5" />
                            <span>24-48h Results</span>
                        </div>
                    </div>
                </div>

                {/* Slider Section */}
                <div className="w-full lg:w-[55%] md:w-[50%] order-1 md:order-2 md:mt-0">
                    <div className="relative mx-auto">
                        <Swiper
                            navigation={{
                                nextEl: '.swiper-navigation-next',
                                prevEl: '.swiper-navigaion-prev',
                            }}
                            modules={[Autoplay, Pagination, Navigation]}
                            onSlideChange={handleSlideChange}
                            allowTouchMove={true}
                            className="mySwiper"
                            loop={true}
                        >

                            <SwiperSlide>
                                <div className="aspect-video md:rounded-3xl rounded-lg shadow-md overflow-hidden md:p-2.5 bg-white">
                                    <iframe
                                        ref={videoRef}
                                        src="https://www.youtube.com/embed/16cUS5uc08o?si=KPqSRp5SAURQtFLQ?autoplay=1"
                                        title="YouTube video player"
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        allowFullScreen
                                        className="w-full h-full md:rounded-2xl"
                                    />

                                </div>
                            </SwiperSlide>
                            {slides.map((slide: any) => (
                                <SwiperSlide key={slide?._id} className='bg-white md:p-2.5 md:rounded-4xl rounded-lg'>
                                    <Link href={slide?.link || '#'} target={slide?.target || '_self'} className="block">
                                        <Image
                                            width={600}
                                            height={400}
                                            src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${slide?.imgURL}`}
                                            alt={slide?.title}
                                            className="md:rounded-3xl rounded-lg shadow-md w-full"
                                        />
                                    </Link>
                                </SwiperSlide>
                            ))}
                        </Swiper>

                        {/* Navigation Arrows */}
                        <div className="absolute inset-0 flex items-center justify-between md:px-4 px-2 z-50 pointer-events-none">
                            <button
                                className="swiper-navigaion-prev bg-white/60 hover:bg-white text-primary/70 p-3 rounded-full shadow-lg pointer-events-auto inline-block cursor-pointer disabled:cursor-auto disabled:hover:bg-white/60"
                                aria-label="Previous slide"
                            >
                                <FaAngleLeft className="text-lg" />
                            </button>
                            <button
                                className="swiper-navigation-next bg-white/60 hover:bg-white text-primary/70 p-3 rounded-full shadow-lg pointer-events-auto inline-block cursor-pointer disabled:cursor-auto disabled:hover:bg-white/60"
                                aria-label="Next slide"
                            >
                                <FaAngleRight className="text-lg" />
                            </button>
                        </div>
                        <div className="absolute -bottom-4 -right-4 bg-white rounded-lg shadow-xl p-4 z-10 md:block hidden">
                            <div className="flex items-center">
                                <div className="bg-orange-500 animate-pulse p-2 rounded-lg mr-3">
                                    <i className="fas fa-envelope-open-text text-primary text-2xl"></i>
                                </div>
                                <div>
                                    <p className="font-bold text-gray-800">Digital + Physical Reports</p>
                                    <p className="text-sm text-gray-600">Delivered to your doorstep</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}