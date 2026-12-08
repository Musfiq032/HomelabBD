'use client';

import { useState, useRef, useEffect, Fragment } from 'react';
import Image from 'next/image';
import {
    FaUserCircle,
    FaFacebookF,
    FaWhatsapp,
    FaMapMarkerAlt,
    FaUser,
    FaHistory,
    FaSignOutAlt,
    FaYoutube,
    FaPhoneAlt,
    FaBars,
} from 'react-icons/fa';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { logoutUser } from '@/api-services/auth/logoutUser';
import { useUser } from '@/providers/UserProvider';
import { BeakerIcon, GiftIcon, HomeIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { BeakerIcon as BeakerIconSolid, GiftIcon as GiftIconSolid, HomeIcon as HomeIconSolid, ArrowDownTrayIcon as ArrowDownTrayIconSolid } from '@heroicons/react/24/solid';
import { FaQrcode } from 'react-icons/fa6';
import Cart from '@/components/homelab/Cart';
import Sidebar from '../sidebar/Sidebar';
import MobileSearch from '@/components/homelab/MobileSearch';
import { useCart } from '@/providers/CartProvider';
import CollectionRequest from '@/components/homelab/CollectionRequest';
import { Menu, MenuButton, MenuItem, MenuItems, Transition } from '@headlessui/react';
import Avatar from '../Avatar';

const Header = () => {
    const [lastScrollY, setLastScrollY] = useState(0);
    const [showTopHeader, setShowTopHeader] = useState(true);

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { user, setUser } = useUser();
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false); // Simulate logged-in state
    const [scrolled, setScrolled] = useState(false);
    const userRef = useRef<HTMLDivElement>(null);

    const { cartItems } = useCart();

    const router = useRouter();
    const pathname = usePathname();

    if (user) {
        user.initial = user.name ? user.name.charAt(0).toUpperCase() : 'U';
    }

    const logout = async () => {
        router.push("/", { scroll: false });
        await logoutUser();
        setUser(null);
        window.location.reload(); // Forces the page to reload
    };

    // scroll top header toogle
    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            if (currentScrollY > lastScrollY && currentScrollY > 50) {
                // Scrolling down
                setShowTopHeader(false);
            } else if (currentScrollY < lastScrollY) {
                // Scrolling up
                setShowTopHeader(true);
            }

            setLastScrollY(currentScrollY);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [lastScrollY]);

    // Check user login state on mount
    useEffect(() => {
        if (user) {
            setIsLoggedIn(true);
        } else { setIsLoggedIn(false); }
    }, [user]);

    // Handle scroll effect
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (userRef.current && !userRef.current.contains(event.target as Node)) {
                setUserDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);


    const menuItems = [
        {
            name: 'Diagnostic',
            href: '/diagnostic',
            icon: BeakerIcon, // 🧪 Represents lab/diagnostic
        },
        {
            name: 'Packages',
            href: '/package',
            icon: GiftIcon, // 🎁 Represents bundled offers/packages
        },
        // add more items as needed
    ];

    const mobileMenuItems = [
        {
            name: 'Home',
            href: '/',
            icon: HomeIcon, // 🏠 Home
            iconActive: HomeIconSolid
        },
        {
            name: 'Diagnostic',
            href: '/diagnostic',
            icon: BeakerIcon, // 🧪 Represents lab/diagnostic
            iconActive: BeakerIconSolid
        },
        {
            name: 'Packages',
            href: '/package',
            icon: GiftIcon, // 🎁 Represents bundled offers/packages
            iconActive: GiftIconSolid
        },
        // add more items as needed
    ];


    mobileMenuItems.push({
        name: 'Reports',
        href: '/report-login',
        icon: ArrowDownTrayIcon,
        iconActive: ArrowDownTrayIconSolid,
    },)
    // hidden md:block
    return (
        <>
            <header className={`fixed w-full top-0 z-50`}>
                {/* Top call-to-action bar - Hidden on mobile */}
                <div className={`hidden md:block bg-linear-to-r from-primary-dark to-primary text-white text-sm px-4 py-1.5 transition-all duration-300 ${showTopHeader ? 'translate-y-0' : '-translate-y-full '}`}>
                    <div className="container mx-auto flex justify-between items-center">
                        <div className="flex items-center space-x-10">
                            <div className="flex items-center">
                                <FaPhoneAlt className="mr-2 text-white" />
                                <Link href="tel:01337460997" className="font-medium ml-1 hover:underline transition text-base ">01337-460997</Link>
                            </div>
                            <div className="flex items-center">
                                <FaMapMarkerAlt className="mr-2 text-white text-[15px]" />
                                <span>Service Areas: </span>
                                <span className="ml-1">Dhaka</span>
                            </div>
                        </div>

                        <div className="flex space-x-3 text-[15px]">
                            <a href="https://www.facebook.com/homelabbd/" target='blank' aria-label="Facebook" className="hover:text-secondary transition"><FaFacebookF /></a>
                            <a href="https://www.youtube.com/@HomelabBD" target='blank' aria-label="Youtube" className="hover:text-secondary transition"><FaYoutube /></a>
                            <a href="https://api.whatsapp.com/send?phone=8801337460997&text&context=Afcln-Jsixg0bw6bAih53x1j0sYHvpcCeqNR1y4ht12v9xxmgJpjRrasDcg4qxS4lL5nz-UULeMx5VllJXT_EuJgyL19dP7YJAxRDUouV-QAgEBzD7v90NPc12io8bTXCNYGVlVoB-k6vYC0ubK2C8sCBw" target='blank' aria-label="WhatsApp" className="hover:text-secondary transition"><FaWhatsapp /></a>
                        </div>
                    </div>
                </div>

                {/* Main navigation - Sticky on scroll */}
                <div className={`bg-white shadow-sm transition-all duration-300 ${!showTopHeader ? `md:sticky top-0 md:-mt-[36px] ${(pathname === '/' || pathname.startsWith('/diagnostic/') || pathname.startsWith('/package/')) ? "-mt-[64px]" : ''} ` : ''} `}>
                    <div className={`container mx-auto px-4 py-3 flex justify-between items-center md:border-b-0 border-b border-b-gray-200`}>

                        {/* Logo */}
                        <div className="flex-1 md:flex-none">
                            <Link href="/" className="lg:flex hidden items-center space-x-2">
                                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center relative">
                                    <Image
                                        src="/logo.png"
                                        alt="Homelabbd Logo"
                                        fill
                                        sizes='auto'
                                        style={{ objectFit: 'contain' }}
                                    />
                                </div>
                                <span className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-dark to-primary">Homelab <span className='text-red-500'>BD</span></span>
                            </Link>

                            {/* mobile menu */}
                            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden flex items-center md:space-x-2 space-x-1.5">
                                <FaBars className='w-6 h-6 text-gray-700 inline-block' />
                                {/* <FaBars className='w-6 h-6 text-gray-700 sm:inline-block hidden' /> */}
                                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center relative">
                                    <Image
                                        src="/logo.png"
                                        alt="Homelabbd Logo"
                                        fill
                                        sizes='auto'
                                        style={{ objectFit: 'contain' }}
                                    />
                                </div>
                                <span className="text-lg font-bold text-primary text-nowrap">Homelab <span className='text-red-500'>BD</span></span>
                            </button>
                        </div>

                        {/* Desktop Navigation */}
                        <nav className="hidden lg:flex xl:space-x-6 space-x-3 mr-auto xl:ml-16 ml-8">
                            {
                                menuItems.map((item) => (
                                    <Link key={item?.name} href={item?.href} className={`font-medium hover:text-primary transition ${item.href === pathname ? 'text-primary' : ''}`}>{item?.name}</Link>
                                ))
                            }
                        </nav>
                        <div className="px-4 xl:px-6 md:flex items-center gap-2 hidden">
                            <Link
                                href="/upload-prescription"
                                className="relative overflow-hidden group text-sm"
                            >
                                <span className="relative z-10 flex items-center justify-center gap-1 md:px-5 px-3 md:py-2.5 py-2 font-semibold  rounded-lg text-green-800 animate-heartbeat">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-5 w-5"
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
                                    <span className="tracking-wide">
                                        Upload Prescription
                                    </span>
                                </span>
                            </Link>

                            <Link
                                href="/report-login"
                                className="relative overflow-hidden group text-sm"
                            >
                                <span className="relative z-10 flex items-center justify-center md:px-5 px-3 md:py-2.5 py-2 font-medium text-white bg-red-100 rounded-lg hover:bg-red-200">
                                    <span className="text-red-600 font-bold tracking-wide animate-pulse">
                                        <span className='lg:inline hidden'>Download</span> Report
                                    </span>
                                    <svg
                                        className="w-5 h-5 ml-2 text-red-600 animate-bounce"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                        />
                                    </svg>
                                </span>
                            </Link>
                        </div>

                        {/* Right section */}
                        <div className="flex items-center md:gap-2">

                            {/* Mobile user avatar (always visible) */}
                            {/* Profile dropdown */}
                            {
                                isLoggedIn ?
                                    <Menu as="div" className="relative me-2 md:hidden">
                                        <div>
                                            <MenuButton className="cursor-pointer">
                                                <Avatar name={user?.initial} />
                                            </MenuButton>
                                        </div>
                                        <Transition
                                            as={Fragment}
                                            enter="transition ease-out duration-100"
                                            enterFrom="transform opacity-0 scale-95"
                                            enterTo="transform opacity-100 scale-100"
                                            leave="transition ease-in duration-75"
                                            leaveFrom="transform opacity-100 scale-100"
                                            leaveTo="transform opacity-0 scale-95"
                                        >
                                            <MenuItems className="absolute z-[999] -right-9 bg-white  mt-2 w-64 origin-top-right rounded-md py-1 shadow-lg ring-1 ring-primary/50 ring-opacity-5 focus:outline-none">

                                                <MenuItem>
                                                    <Link
                                                        href="/profile"
                                                        className={
                                                            "flex items-center gap-2 px-4 py-1.5 text-base font-medium text-gray-700 hover:bg-gray-100 w-full"
                                                        }
                                                    >
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            strokeWidth={1.5}
                                                            stroke="currentColor"
                                                            className="size-5"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                                                            />
                                                        </svg>

                                                        <span>My Profile</span>
                                                    </Link>
                                                </MenuItem>
                                                <MenuItem>
                                                    <Link
                                                        href="/order"
                                                        className={
                                                            "flex items-center gap-2 px-4 py-1.5 text-base font-medium text-gray-700 hover:bg-gray-100 w-full"
                                                        }
                                                    >
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            strokeWidth={1.5}
                                                            stroke="currentColor"
                                                            className="size-5"
                                                        >
                                                            {/* Bag body */}
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M7 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"
                                                            />
                                                            {/* Handles */}
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M9 9V7a3 3 0 0 1 6 0v2"
                                                            />
                                                        </svg>


                                                        <span>My Orders</span>
                                                    </Link>
                                                </MenuItem>
                                                <MenuItem>
                                                    <button
                                                        onClick={logout}
                                                        type="button"
                                                        className={
                                                            "flex items-center gap-2 px-4 py-1.5 text-base font-medium text-gray-700 hover:bg-gray-100 w-full"
                                                        }
                                                    >
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            strokeWidth={1.5}
                                                            stroke="currentColor"
                                                            className="size-5"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M5.636 5.636a9 9 0 1 0 12.728 0M12 3v9"
                                                            />
                                                        </svg>

                                                        <span>Sign out</span>
                                                    </button>
                                                </MenuItem>
                                            </MenuItems>
                                        </Transition>
                                    </Menu>
                                    :
                                    <Link
                                        href="/login"
                                        className="md:hidden flex items-center space-x-2 px-2.5 py-1.5 rounded bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white transition shadow-md"
                                    >
                                        <span>Login</span>
                                    </Link>
                            }


                            <a
                                href="https://m.me/562144040309834"
                                className="md:hidden text-gray-700 ms-2"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Chat with us on Messenger"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className="size-6"
                                >
                                    {/* Outer bubble */}
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12.022 2C6.376 2 2 6.127 2 11.701c0 2.916 1.198 5.435 3.148 7.176.336.303.267.478.324 2.348.005.131.041.259.107.373.065.114.157.21.268.28.11.07.237.111.368.121.13.01.261-.012.381-.064 2.133-.94 2.161-1.014 2.523-.916 6.181 1.702 12.881-2.254 12.881-9.316C22 6.127 17.669 2 12.022 2Z"
                                    />
                                    {/* Messenger lightning symbol */}
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M18.04 9.465l-2.944 4.66a1.5 1.5 0 0 1-2.174.341l-2.342-1.753a.75.75 0 0 0-.926 0L6.695 15.17a.5.5 0 0 1-.691-.632l2.943-4.66a1.5 1.5 0 0 1 2.175-.341l2.342 1.753a.75.75 0 0 0 .926 0l3.161-2.394a.5.5 0 0 1 .691.632Z"
                                    />
                                </svg>
                            </a>


                            {/* Cart with dropdown */}
                            <Cart />

                            {/* User profile dropdown - Desktop */}
                            {isLoggedIn ? (
                                <div className="hidden md:block relative" ref={userRef}>
                                    <button
                                        onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                                        className="flex items-center space-x-2 bg-gray-100 rounded-full pl-1 pr-3 py-1 cursor-pointer hover:bg-gray-200 transition"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white">
                                            <span>{user?.initial}</span>
                                        </div>
                                        <span className="font-medium text-sm">{user?.name.split(' ')[0]}</span>
                                    </button>

                                    {userDropdownOpen && (
                                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-2 z-[950] border border-gray-100">
                                            <div className="px-4 py-2 border-b">
                                                <p className="font-medium text-sm">{user?.name}</p>
                                                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                                            </div>
                                            {
                                                user && ["super_admin", "admin", "rent_collector", "account_admin", "hr_admin", "report_processor"].includes(user?.role) && (
                                                    <Link
                                                        href="/user"
                                                        className="px-4 py-2 flex items-center hover:bg-gray-50 text-sm"
                                                        onClick={() => { setUserDropdownOpen(false) }}
                                                    >
                                                        <FaQrcode className="text-gray-500 mr-2" />
                                                        <span>Dashboard</span>
                                                    </Link>
                                                )
                                            }
                                            {
                                                user && ["provider"].includes(user?.role) && (
                                                    <Link
                                                        href="/dashboard"
                                                        className="px-4 py-2 flex items-center hover:bg-gray-50 text-sm"
                                                        onClick={() => { setUserDropdownOpen(false) }}
                                                    >
                                                        <FaQrcode className="text-gray-500 mr-2" />
                                                        <span>Dashboard</span>
                                                    </Link>
                                                )
                                            }
                                            <Link href="/profile" onClick={() => setUserDropdownOpen(false)} className="px-4 py-2 flex items-center hover:bg-gray-50 text-sm">
                                                <FaUser className="text-gray-500 mr-2" />
                                                <span>My Profile</span>
                                            </Link>
                                            <Link href="/order" onClick={() => setUserDropdownOpen(false)} className="px-4 py-2 flex items-center hover:bg-gray-50 text-sm">
                                                <FaHistory className="text-gray-500 mr-2" />
                                                <span>My Orders</span>
                                            </Link>
                                            <button onClick={async () => await logout()} className="w-full cursor-pointer px-4 py-2 flex items-center hover:bg-gray-50 text-sm border-t text-red-500">
                                                <FaSignOutAlt className="text-red-500 mr-2" />
                                                <span>Logout</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <Link
                                    href="/login"
                                    className="hidden md:flex items-center space-x-2 px-4 md:py-2.5 py-2 rounded-lg bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white transition shadow-md"
                                >
                                    <FaUserCircle />
                                    <span>Login</span>
                                </Link>
                            )}


                        </div>
                    </div>

                    {/* mobile search start */}
                    {
                        (pathname === '/' || pathname.startsWith('/diagnostic/') || pathname.startsWith('/package/')) &&
                        <div className='md:hidden flex items-center z-40 bg-white border-gray-300 shadow '>
                            <div className={`w-full ${showTopHeader ? 'pe-4' : ''}`}>
                                <MobileSearch />
                            </div>

                            {
                                !showTopHeader &&
                                <div className={cartItems.length > 0 ? 'pe-4' : 'pe-2'}>
                                    <Cart />
                                </div>
                            }
                        </div>
                    }
                    {/*End of  mobile search */}


                    {/* Mobile Bottom Navigation Bar */}
                    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
                        <div className="flex justify-around items-center px-2 py-1">
                            {mobileMenuItems.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${isActive ? 'text-primary' : 'text-gray-500 hover:text-gray-700'
                                            }`}
                                    >
                                        {
                                            isActive ? <item.iconActive className={`h-6 w-6`} /> : <item.icon
                                                className={`h-6 w-6 `}
                                            />
                                        }

                                        <span className="text-xs mt-1 font-semibold">{item.name}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </div>


            </header>
            {
                user?.role === 'provider' &&
                <CollectionRequest />
            }
            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                user={user}
            />
        </>
    );
};

export default Header;