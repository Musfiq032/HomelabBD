"use client";

/* eslint-disable @next/next/no-img-element */
import { Fragment, useEffect, useState } from "react";
import {
  Disclosure,
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
  Transition,
} from "@headlessui/react";
import {
  BellIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logoutUser } from "@/api-services/auth/logoutUser";
import Avatar from "../Avatar";
import logo from "../../../../public/logo.png";
import { RiFullscreenExitLine, RiFullscreenLine } from "react-icons/ri";
import "core-js";
import Image from "next/image";
import { FiClock, FiInbox } from "react-icons/fi";
import { formatDistanceToNow } from "date-fns";
import { markAsReadNotification } from "@/api-services/notification/markAsReadNotificationClient.";
import tagRevalidate from "@/lib/tagRevalidate";
import { useSocket } from "@/hooks/useSocket";


export default function HeaderAdmin({
  handleSidebarCollapsed,
  user,
  notifications = [],
}: {
  handleSidebarCollapsed?: any;
  user: any;
  notifications?: any[];
}) {
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [userNameFirstLetter, setUserNameFirstLetter] = useState("H");
  const pathname = usePathname();
  const router = useRouter();

  const [prevUnreadCount, setPrevUnreadCount] = useState(0);

  // Check if there's at least one unread notification
  const unreadNotifications = notifications.filter(
    (n) => n.readStatus === "unread"
  );
  const hasUnread = unreadNotifications.length > 0;

  // Play sound if a new unread notification arrives
  useEffect(() => {
    if (unreadNotifications.length > prevUnreadCount) {
      const audio = new Audio("/notification.mp3"); // Ensure this file is inside the "public" folder
      audio.play();
    }
    setPrevUnreadCount(unreadNotifications.length);
  }, [unreadNotifications.length]);


  //  socket to get real time data
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    // listen for 'notificationCreated' events
    socket.on('notificationCreated', async (newOrder: any) => {
      await tagRevalidate("order");
    });

    // cleanup listener on unmount
    return () => {
      socket.off('notificationCreated');
    };
  }, [socket]);
  //end of socket

  const handleNotification = async (id: any, link: any, readStatus: any) => {
    if (readStatus === 'unread') {
      await markAsReadNotification(id);
      tagRevalidate("notification");
    }
    if (link) {
      router.push(link)
    }
  }


  useEffect(() => {
    // Check if running on the client side
    if (typeof window !== "undefined") {
      if (user) {
        const nameParts = user.name.split(" ");
        let initials;

        if (nameParts.length > 1) {
          const firstName = nameParts[0];
          const lastName = nameParts[nameParts.length - 1];
          initials =
            firstName.charAt(0).toUpperCase() +
            lastName.charAt(0).toUpperCase();
        } else {
          initials =
            nameParts[0].charAt(0).toUpperCase() +
            nameParts[0].charAt(1).toUpperCase();
        }

        setUserNameFirstLetter(initials);
      }
    }
  }, [user]);

  const logout = async () => {
    router.push("/login", { scroll: false });
    await logoutUser();
    window.location.reload(); // Forces the page to reload
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullScreen(true);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullScreen(false);
      });
    }
  };

  return (
    <Disclosure as="nav" className="bg-white border-b border-zinc-200">
      {({ open }: { open: any }) => (
        <>
          <div className="px-4 py-2">
            <div className="relative flex items-center justify-between">
              <div className="flex flex-1 items-center justify-start lg:items-stretch lg:justify-start">
                {pathname === "/" || pathname.startsWith("/user") ? (
                  <Link href={`/user`} className="cursor-pointer">
                    <Image
                      src={logo}
                      alt="logo"
                      width={35}
                      height={35}
                      className="object-contain"
                    />
                  </Link>
                ) : (
                  (pathname.startsWith("/admin") ||
                    pathname.startsWith("/hr")) && (
                    <button onClick={() => handleSidebarCollapsed()}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="size-6"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12"
                        />
                      </svg>
                    </button>
                  )
                )}


              </div>

              <div className="flex items-center space-x-3">
                <Link href={'/user/order/create'} className="border border-red-500 rounded py-1 px-4 font-bold inline-block text-red-600 mr-8 hover:bg-red-200 transition">POS</Link>
                <button
                  type="button"
                  className="relative rounded-md w-8 h-8 text-xl  bg-[#F4F4F5] text-zinc-900 text-center cursor-pointer"
                  onClick={toggleFullScreen}
                >
                  {isFullScreen ? (
                    <RiFullscreenExitLine className="mx-auto" />
                  ) : (
                    <RiFullscreenLine className="mx-auto" />
                  )}
                </button>

                <Menu as="div" className="relative inline-block text-left">
                  <MenuButton className="relative rounded-md w-8 h-8 bg-[#F4F4F5] text-zinc-900 flex items-center justify-center cursor-pointer">
                    <BellIcon className="w-6 h-6" />

                    {/* Notification Badge (Appears if any unread messages exist) */}
                    {hasUnread && (
                      <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-white text-xs font-bold shadow-md">
                        {notifications?.filter((item: any) => item?.readStatus === "unread")?.length}
                      </span>
                    )}
                  </MenuButton>


                  {/* Dropdown Menu */}
                  <MenuItems className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-lg shadow-lg focus:outline-none overflow-hidden">
                    <div className="p-3 text-sm font-semibold text-gray-700 border-b">
                      Notifications
                    </div>

                    {notifications.length > 0 ? (
                      <div className="divide-y divide-gray-200 max-h-64 overflow-y-auto">
                        {notifications.map((item) => (
                          <MenuItem key={item?._id}>
                            <div
                              className={`flex items-center gap-3 p-3 text-sm cursor-pointer ${item?.readStatus === "unread"
                                ? "font-bold text-[#065a78]"
                                : "text-gray-600"
                                }`}
                              onClick={async () => await handleNotification(item?._id, item?.link, item.readStatus)}
                            >
                              <FiClock
                                className={`text-lg ${item?.readStatus === "unread"
                                  ? "text-[#065a78]"
                                  : "text-gray-400"
                                  }`}
                              />
                              <div className="flex-1">
                                <span>{item?.message}</span>
                                <p
                                  className={`text-xs ${item?.readStatus === "unread"
                                    ? "text-gray-500"
                                    : "text-gray-400"
                                    }`}
                                >
                                  {formatDistanceToNow(
                                    new Date(item?.createdAt),
                                    { addSuffix: true }
                                  )}
                                </p>
                              </div>
                            </div>
                          </MenuItem>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 flex flex-col items-center justify-center text-gray-400">
                        <FiInbox className="w-10 h-10 mb-2" />
                        <span className="text-sm">No notifications</span>
                      </div>
                    )}
                  </MenuItems>
                </Menu>

                {/* Profile dropdown */}
                <Menu as="div" className="relative">
                  <div>
                    <MenuButton className="cursor-pointer">
                      <Avatar name={userNameFirstLetter} />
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
                    <MenuItems className="absolute z-[999] right-0 bg-white  mt-2 w-48 origin-top-right rounded-md bg- py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                      <MenuItem>
                        <Link
                          href="/"
                          className={
                            "flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 w-full"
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
                              d="M3 9.75L12 3l9 6.75M4.5 10.5V19.5a1.5 1.5 0 001.5 1.5H18a1.5 1.5 0 001.5-1.5V10.5"
                            />
                          </svg>


                          <span>Homelab BD</span>
                        </Link>
                      </MenuItem>

                      <MenuItem>
                        <Link
                          href="/user/profile"
                          className={
                            "flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 w-full"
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
                      {user &&
                        (user.role === "admin" ||
                          user.role === "super_admin") && (
                          <MenuItem>
                            <Link
                              href="/admin/dashboard"
                              className={
                                "flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 w-full"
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
                                  d="M7.864 4.243A7.5 7.5 0 0 1 19.5 10.5c0 2.92-.556 5.709-1.568 8.268M5.742 6.364A7.465 7.465 0 0 0 4.5 10.5a7.464 7.464 0 0 1-1.15 3.993m1.989 3.559A11.209 11.209 0 0 0 8.25 10.5a3.75 3.75 0 1 1 7.5 0c0 .527-.021 1.049-.064 1.565M12 10.5a14.94 14.94 0 0 1-3.6 9.75m6.633-4.596a18.666 18.666 0 0 1-2.485 5.33"
                                />
                              </svg>

                              <span>Dashboard</span>
                            </Link>
                          </MenuItem>
                        )}
                      <MenuItem>
                        <button
                          onClick={logout}
                          type="button"
                          className={
                            "flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 w-full"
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
              </div>
            </div>
          </div>
        </>
      )}
    </Disclosure>
  );
}
