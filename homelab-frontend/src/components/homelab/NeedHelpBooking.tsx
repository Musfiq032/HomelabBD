import Link from 'next/link'
import React from 'react'

export default function NeedHelpBooking() {
    return (
        <section className="bg-gradient-to-r from-primary to-secondary py-8 md:py-16 relative">
            <div className="absolute inset-0 bg-[url('/image/wave-dots.png')] bg-cover bg-center z-0 opacity-80" />
            <div className="container mx-auto px-4 text-center text-white relative z-10">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-2xl md:text-3xl font-bold mb-4">
                        Need help booking a test?
                    </h2>
                    <p className="text-lg md:text-xl sm:mb-8 mb-6 opacity-90">
                        Our customer care team is ready to assist you with any questions about our diagnostic services.
                    </p>

                    <div className="flex flex-col items-center">
                        <div className='flex sm:flex-row items-center sm:gap-3 gap-2 justify-center w-full'>
                            {/* Call button - white background */}
                            <Link
                                href="tel:01337460997"
                                className="bg-white text-primary-dark font-bold sm:text-base text-sm sm:px-8 px-4 py-4 rounded-full shadow-lg hover:bg-gray-100 transition-all duration-300 flex sm:gap-2 gap-0.5 items-center  justify-center hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="sm:h-6 h-5 sm:w-6 w-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                    />
                                </svg>
                                <span className="whitespace-nowrap">
                                    <span className='sm:inline hidden'>01337-460997</span>
                                    <span className='inline sm:hidden'>Call Now</span>
                                </span>
                            </Link>


                            {/* Upload button - outline style */}
                            <Link
                                href="/upload-prescription"
                                className="bg-transparent border-white border-2 text-white font-bold sm:text-base text-sm sm:px-8 px-3 py-[14px] rounded-full shadow-lg transition-all duration-300 flex sm:gap-2 gap-0.5 items-center   justify-center hover:bg-white hover:text-primary-dark hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="sm:h-6 h-5 sm:w-6 w-5 animate-bounce"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                    />
                                </svg>
                                Upload Prescription
                            </Link>
                        </div>

                        <p className="text-blue-100 text-sm sm:mt-6 mt-4">
                            Available 8:00 AM - 10:00 PM, 7 days a week
                        </p>
                    </div>
                </div>
            </div>
        </section>

    )
}
