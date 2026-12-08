'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  HomeIcon,
  UserCircleIcon,
  DocumentTextIcon,
  GiftIcon,
  BeakerIcon,
  ArrowLeftEndOnRectangleIcon,
  SquaresPlusIcon,
  ShoppingBagIcon,
  CloudArrowUpIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';
import { logoutUser } from '@/api-services/auth/logoutUser';
import { useUser } from '@/providers/UserProvider';
import { FaFacebook, FaWhatsapp, FaYoutube } from 'react-icons/fa6';
import { PencilSquareIcon } from '@heroicons/react/24/solid';

type MenuItem = {
  name: string;
  icon: React.ReactNode;
  path: string;
  isLogout?: boolean;
};

type User = {
  name: string;
  email?: string;
  phone: string;
  role?: string;
} | null;

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  user: User;
};

export default function Sidebar({ isOpen, onClose, user }: SidebarProps) {
  const { setUser } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  // Close sidebar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (isOpen && !target.closest('.sidebar') && !target.closest('.sidebar-toggle')) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);


  const logout = async () => {
    router.push("/", { scroll: false });
    await logoutUser();
    setUser(null);
    window.location.reload(); // Forces the page to reload
  };

  const menuItems: MenuItem[] = [
    {
      name: 'Home',
      icon: <HomeIcon className="h-6 w-6 text-primary-dark" />,
      path: '/'
    },
    {
      name: 'Diagnostics Test',
      icon: <BeakerIcon className="h-6 w-6 text-primary-dark" />,
      path: '/diagnostic'
    },
    {
      name: 'Packages',
      icon: <GiftIcon className="h-6 w-6 text-primary-dark" />,
      path: '/package'
    },
    {
      name: 'Upload Prescription',
      icon: <CloudArrowUpIcon className="h-6 w-6 text-primary-dark" />,
      path: '/upload-prescription'
    },
    {
      name: 'Report Download',
      icon: <DocumentTextIcon className="h-6 w-6 text-primary-dark" />,
      path: '/report-login'
    },

  ];

  if (user && ["super_admin", "admin", "rent_collector", "account_admin", "hr_admin", "report_processor"].includes(user?.role ?? '')) {
    menuItems.unshift(
      {
        name: 'Dashboard',
        icon: <SquaresPlusIcon className="h-6 w-6 text-primary-dark" />,
        path: '/user'
      })
  }

  if (user && ["provider"].includes(user?.role ?? '')) {
    menuItems.unshift(
      {
        name: 'Dashboard',
        icon: <SquaresPlusIcon className="h-6 w-6 text-primary-dark" />,
        path: '/dashboard'
      })
  }

  if (user) {
    menuItems.push(
      {
        name: 'Orders',
        icon: <ShoppingBagIcon className="h-6 w-6 text-primary-dark" />,
        path: '/order'
      },
      {
        name: 'Logout',
        icon: <ArrowLeftEndOnRectangleIcon className="h-6 w-6 text-red-600" />,
        path: '#',
        isLogout: true
      }
    )
  }

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 lg:hidden" />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-80 bg-white shadow-xl transform ${isOpen ? 'translate-x-0' : '-translate-x-full'
          } transition-transform duration-300 ease-in-out z-50 lg:hidden sidebar`}
      >
        {/* Logo with blue background and rounded bottom */}
        <div className="bg-primary-dark p-5 flex items-center space-x-3 rounded-br-2xl" onClick={() => onClose()}>
          <ArrowLeftIcon className='w-5 h-5 text-white' />
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center relative">
            <Image
              src="/logo.png"
              alt="Homelabbd Logo"
              fill
              sizes="auto"
              style={{ objectFit: 'contain' }}
              className="p-1"
            />
          </div>
          <div>
            <span className="text-xl font-bold text-white">
              Homelab <span className="text-red-300">BD</span>
            </span>
            <p className="text-xs text-blue-100">Medical Diagnostics Services</p>
          </div>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-blue-100">
          {user ? (
            <div className="flex items-center space-x-4">
              <div className="relative w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                <div className="bg-blue-200 w-full h-full rounded-xl flex items-center justify-center">
                  <span className="text-xl font-bold text-primary-dark">
                    {user?.name.charAt(0)}
                  </span>
                </div>
                <Link
                  href="/profile"
                  onClick={() => onClose()}
                  className="absolute -top-1 -right-1 bg-white rounded-full p-1 shadow hover:bg-gray-100 transition"
                >
                  <PencilSquareIcon className="h-4 w-4 text-primary-dark" />
                </Link>
              </div>
              <div>
                <p className="font-bold text-gray-800">{user?.name}</p>
                <p className="text-sm text-gray-500">{user?.phone}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                <UserCircleIcon className="h-8 w-8 text-primary-dark" />
              </div>
              <div>
                <p className="font-bold text-gray-800">Guest User</p>
                <p className="text-sm text-gray-500">Sign in for full access</p>
              </div>
            </div>
          )}
        </div>


        {/* Menu Items */}
        <nav className="p-4 overflow-y-auto h-[calc(100vh-300px)]">
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <li key={item?.name}>
                {item.isLogout ? (
                  <button
                    onClick={async () => await logout()}
                    className="flex items-center space-x-3 p-1 rounded-xl transition-all w-full hover:bg-red-50 text-red-600"
                  >
                    <div className="bg-red-50 p-2 rounded-lg">
                      {item?.icon}
                    </div>
                    <span>{item?.name}</span>
                  </button>
                ) : (
                  <Link
                    href={item?.path}
                    onClick={() => onClose()}
                    className={`flex items-center space-x-3 p-1 rounded-xl transition-all ${pathname === item?.path
                      ? 'bg-blue-50 text-primary-dark font-medium border-l-4 border-primary-dark'
                      : 'hover:bg-blue-50 text-gray-700'
                      }`}
                  >
                    <div className="bg-blue-50 p-2 rounded-lg">
                      {item?.icon}
                    </div>
                    <span className='font-medium'>{item?.name}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>


        {/* Sidebar Footer for Mobile */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
          <div className="flex justify-center space-x-6 mb-2">
            <a href="https://www.facebook.com/homelabbd/" target="_blank" rel="noopener noreferrer">
              <FaFacebook className="text-primary-dark w-6 h-6 hover:scale-110 transition-transform" />
            </a>
            <a href="https://www.youtube.com/@HomelabBD" target="_blank" rel="noopener noreferrer">
              <FaYoutube className="text-red-600 w-6 h-6 hover:scale-110 transition-transform" />
            </a>
            <a href="https://api.whatsapp.com/send?phone=8801337460997&text&context=Afcln-Jsixg0bw6bAih53x1j0sYHvpcCeqNR1y4ht12v9xxmgJpjRrasDcg4qxS4lL5nz-UULeMx5VllJXT_EuJgyL19dP7YJAxRDUouV-QAgEBzD7v90NPc12io8bTXCNYGVlVoB-k6vYC0ubK2C8sCBw" target="_blank" rel="noopener noreferrer">
              <FaWhatsapp className="text-green-500 w-6 h-6 hover:scale-110 transition-transform" />
            </a>
          </div>
          <p className="text-center text-xs text-gray-500">
            © {new Date().getFullYear()} Homelab BD. All rights reserved.
          </p>
        </div>

      </aside>
    </>
  );
}