'use client';

import { ChevronUpIcon } from '@heroicons/react/24/solid';
import Image from 'next/image'
import Link from 'next/link'
import Script from 'next/script';
import React, { useEffect, useState } from 'react'
import { FaClock, FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from 'react-icons/fa'
import { FaFacebookF, FaWhatsapp, FaYoutube } from 'react-icons/fa6'
import TawkToWidget from './TawkToWidget';

export default function Footer() {
    const [isVisible, setIsVisible] = useState(false);

    // Show button after scrolling down 300px
    useEffect(() => {
        const toggleVisibility = () => {
            if (window.scrollY > 500) {
                setIsVisible(true);
            } else {
                setIsVisible(false);
            }
        };

        window.addEventListener('scroll', toggleVisibility);
        return () => window.removeEventListener('scroll', toggleVisibility);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    return (
        <>
            <footer className="bg-gray-900 text-white md:pt-16 pt-8 pb-8 md:mb-0 mb-[69px] text-base relative">
                <div className="absolute inset-0 bg-[url('/image/wave-dots.png')] bg-cover bg-center opacity-50 -z-0" />
                <div className="container mx-auto px-4 relative z-0">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
                        <div>
                            <div className="flex items-center space-x-2 mb-4">
                                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                                    <div className='grow w-10 h-10 grid place-items-center'>
                                        <Image
                                            src="/logo.png"
                                            alt="Homelabbd Logo"
                                            width={35}
                                            height={35}
                                        />
                                    </div>
                                </div>
                                <span className="text-xl font-bold">Homelab BD</span>
                            </div>
                            <p className="text-gray-400 mb-4">Bringing diagnostic services to your doorstep with professional care and accurate results.</p>
                            <div className="flex space-x-4">
                                <a href="https://www.facebook.com/homelabbd/" target='blank' className="text-gray-400 hover:text-white transition" aria-label="Facebook">
                                    <FaFacebookF className='w-5 h-5' />
                                </a>
                                <a href="https://www.youtube.com/@HomelabBD" target='blank' className="text-gray-400 hover:text-white transition" aria-label="Twitter">
                                    <FaYoutube className='w-5 h-5' />
                                </a>
                                <a href="https://api.whatsapp.com/send?phone=8801337460997&text&context=Afcln-Jsixg0bw6bAih53x1j0sYHvpcCeqNR1y4ht12v9xxmgJpjRrasDcg4qxS4lL5nz-UULeMx5VllJXT_EuJgyL19dP7YJAxRDUouV-QAgEBzD7v90NPc12io8bTXCNYGVlVoB-k6vYC0ubK2C8sCBw" target='blank' className="text-gray-400 hover:text-white transition" aria-label="LinkedIn">
                                    <FaWhatsapp className='w-5 h-5' />
                                </a>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-bold mb-4">Quick Links</h3>
                            <ul className="space-y-2">
                                <li><Link href="/" className="text-gray-400 hover:text-white transition">Home</Link></li>
                                <li><Link href="/diagnostic" className="text-gray-400 hover:text-white transition">Services</Link></li>
                                <li><Link href="/package" className="text-gray-400 hover:text-white transition">Packages</Link></li>
                                <li><Link href="/#hospitals" className="text-gray-400 hover:text-white transition">Partner Hospitals</Link></li>
                                {/* <li><Link href="#" className="text-gray-400 hover:text-white transition">About Us</Link></li> */}
                            </ul>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold mb-4">Services</h3>
                            <ul className="space-y-2">
                                <li><Link href="/diagnostic" className="text-gray-400 hover:text-white transition">Blood Tests</Link></li>
                                <li><Link href="/diagnostic" className="text-gray-400 hover:text-white transition">Pathology Tests</Link></li>
                                <li><Link href="/diagnostic" className="text-gray-400 hover:text-white transition">Urine Tests</Link></li>
                                <li><Link href="/diagnostic" className="text-gray-400 hover:text-white transition">Stool Tests</Link></li>
                                <li><Link href="/package" className="text-gray-400 hover:text-white transition">Health Packages</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="text-lg font-bold mb-4">Contact Us</h3>
                            <ul className="space-y-3">
                                <li className="flex items-start">
                                    <FaMapMarkerAlt className="text-gray-400 mt-1 mr-3" />
                                    <span className="text-gray-400">Sher-e-Bangla Nagar, Dhaka 1207, Bangladesh</span>
                                </li>
                                <li className="flex items-start">
                                    <FaPhoneAlt className="text-gray-400 mt-1 mr-3" />
                                    <a href='tel:01337460997' className="text-gray-400">+880 1337-460997</a>
                                </li>
                                <li className="flex items-start">
                                    <FaEnvelope className="text-gray-400 mt-1 mr-3" />
                                    <span className="text-gray-400">info@homelabbd.com</span>
                                </li>
                                <li className="flex items-start">
                                    <FaClock className="text-gray-400 mt-1 mr-3" />
                                    <span className="text-gray-400">Daily: 8:00 AM - 10:00 PM</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-gray-800 pt-8">
                        <div className="flex flex-col md:flex-row justify-between items-center">
                            <p className="text-gray-500 text-sm">
                                © {new Date().getFullYear()} Homelabbd.com. All rights reserved.
                            </p>
                            <div className="flex space-x-6 mt-4 md:mt-0">
                                <Link href="/privacy" className="text-gray-500 hover:text-gray-400 text-sm">Privacy Policy</Link>
                                <Link href="/terms" className="text-gray-500 hover:text-gray-400 text-sm">Terms of Service</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
            {/* Tawk.to live chat script */}
            <TawkToWidget />
            <button
                onClick={scrollToTop}
                className={`fixed md:block hidden bottom-[100px] right-7 z-50 p-3 rounded-full bg-primary-dark text-white shadow-lg border border-white transition-opacity duration-300 cursor-pointer ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    } hover:bg-secondary`}
                aria-label="Back to top"
            >
                <ChevronUpIcon className="w-8 h-8" />
            </button>
        </>

    )
}
