"use client";

import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import {
  SquaresPlusIcon,
  UsersIcon,
  ShieldCheckIcon,
  ListBulletIcon,
  ClipboardDocumentListIcon,
  MapPinIcon,
  Cog6ToothIcon,
  BellIcon,
  TagIcon
} from "@heroicons/react/24/outline";
import { GiMedicalDrip, GiMedicines } from "react-icons/gi";
import { MdDisplaySettings, MdLoop, MdOutlineMedicalServices, MdOutlineModelTraining } from "react-icons/md";
import { PiBarcode } from "react-icons/pi";
import { LuStethoscope } from "react-icons/lu";
import { FiUserPlus } from "react-icons/fi";
import Image from "next/image";
import logo from "../../../../public/logo.svg";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TbHospital } from "react-icons/tb";
import { TfiLayoutSliderAlt } from "react-icons/tfi";

const navigations = [
  {
    heading: "MENU",
    headingClassName: "pl-4 pt-2 pb-4",
    navItems: [
      { name: "Dashboard", href: "/admin/dashboard", icon: SquaresPlusIcon },
      { name: "Permission", href: "/admin/permission", icon: ShieldCheckIcon, roles: ["super_admin"], },
      { name: "User", href: "/admin/user", icon: UsersIcon },
      {
        group: "BD GEO",
        items: [
          {
            name: "Division",
            href: "/admin/bd/division",
            roles: ["super_admin", "admin"],
          },
          {
            name: "District",
            href: "/admin/bd/district",
            roles: ["super_admin", "admin"],
          },
          {
            name: "Thana",
            href: "/admin/bd/thana",
            roles: ["super_admin", "admin"],
          },
        ],
        icon: MapPinIcon,
        roles: ["super_admin", "admin"],
      },
      {
        name: "Hosptal",
        href: "/admin/hospital",
        icon: TbHospital,
      },
      {
        name: "Banner",
        href: "/admin/banner",
        icon: TfiLayoutSliderAlt,
      },
      {
        group: "Service",
        items: [
          {
            name: "Service Division",
            href: "/admin/service-division",
            roles: ["super_admin", "admin"],
          },
          {
            name: "Service Group",
            href: "/admin/service-group",
            roles: ["super_admin", "admin"],
          },
          {
            name: "Diagnostic test",
            href: "/admin/service",
            roles: ["super_admin", "admin"],
          },
          {
            name: "Packages",
            href: "/admin/package",
            roles: ["super_admin", "admin"],
          },
        ],
        icon: MdOutlineMedicalServices,
        roles: ["super_admin", "admin"],
      },
      {
        name: "Coupon",
        href: "/admin/coupon",
        icon: TagIcon,
      },
    ],
  },
  {
    heading: "ACCOUNTS",
    navItems: [
      {
        name: "Expense category",
        href: "/admin/expense-category",
        icon: ListBulletIcon,
      },
    ],
  },
  {
    heading: "SETTINGS",
    navItems: [
      {
        name: "Notification",
        href: "/admin/notification",
        icon: BellIcon,
        roles: ["super_admin"],
      },
    ],
  },
];

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}
export default function SidebarAdmin({
  handleSidebarCollapsed,
  handleForceSidebarCollapsed,
  user
}: {
  handleSidebarCollapsed?: any;
  handleForceSidebarCollapsed?: any;
  user?: any;
}) {
  const pathname = usePathname();

  return (
    <aside>
      <nav className="h-screen bg-gray-800 text-gray-100  overflow-auto flex flex-col justify-between  scrollbar-thumb-gray-500 scrollbar-track-gray-100 scrollbar-thin">
        <div>
          <div className="p-3 top-0 sticky  z-[999] border-b border-gray-600 bg-gray-800">
            <Link
              href="/user"
              className="text-xl font-semibold pt-0.5 flex items-center gap-2"
              title={process.env.NEXT_PUBLIC_APP_NAME}
            >
              <Image
                src={logo}
                alt="Logo"
                width={45}
                className="flex-shrink-0"
              />
              <h2 className="truncate">{process.env.NEXT_PUBLIC_APP_NAME}</h2>
            </Link>
          </div>

          {/* Sidebar links */}
          <div className="space-y-0 mt-4 relative">
            <div className="absolute right-4 top-0">
              <button
                className="rounded-full size-9 grid place-items-center bg-red-500 xl:hidden"
                onClick={() => handleSidebarCollapsed()}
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
                    d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75"
                  />
                </svg>
              </button>
            </div>
            {/* full navigation start */}
            {navigations.map((nav: any, index: number) => (
              <div key={index}>
                <p
                  className={`${nav?.headingClassName
                    ? nav?.headingClassName
                    : "pl-4 pt-6 pb-2"
                    } text-gray-400`}
                >
                  {nav?.heading}
                </p>

                {nav.navItems
                  .filter((item: any) => !item.roles || item.roles.includes(user.role))
                  .map((item: any, index: number) => {
                    if (!item.group) {
                      return (
                        <Link
                          key={index}
                          href={item.href}
                          className={
                            // pathname.startsWith(item.href)
                            pathname === item.href
                              ? "flex items-center 2xl:py-1.5 py-1 px-4  bg-gray-700 text-white"
                              : "flex items-center 2xl:py-1.5 py-1 px-4 transition duration-200 hover:bg-gray-700 hover:text-white"
                          }
                        >
                          <item.icon className="2xl:h-6 2xl:w-6 w-5 h-5 mr-2" />
                          {item.name}
                        </Link>
                      );
                    } else {
                      return (
                        <Disclosure as="div" key={index}>
                          {({ open }) => (
                            <>
                              <DisclosureButton className="w-full 2xl:py-1.5 py-1 px-4 flex justify-between leading-7 transition duration-200 hover:bg-gray-700 hover:text-white">
                                <div className="flex items-center">
                                  <div>
                                    <item.icon className="2xl:h-6 2xl:w-6 w-5 h-5 mr-2" />
                                  </div>
                                  <span className="text-start">{item.group}</span>
                                </div>
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  strokeWidth="1.5"
                                  stroke="currentColor"
                                  className={classNames(
                                    open ? "rotate-90" : "",
                                    "size-5 flex-none mt-1 text-zinc-400"
                                  )}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="m8.25 4.5 7.5 7.5-7.5 7.5"
                                  />
                                </svg>
                              </DisclosureButton>
                              <DisclosurePanel className="space-y-0 pl-4">
                                {item.items.map((item: any) => (
                                  <Link
                                    key={item.name}
                                    href={item.href}
                                    className={
                                      // pathname.startsWith(item.href)
                                      pathname === item.href
                                        ? "block pl-4 py-0.5 text-sm leading-7  bg-gray-700 text-white border-l border-l-gray-600"
                                        : "block pl-4 py-0.5 text-sm leading-7 transition duration-200 hover:bg-gray-700 text-gray-400 hover:text-white border-l border-l-gray-600"
                                    }
                                  >
                                    {item.name}
                                  </Link>
                                ))}
                              </DisclosurePanel>
                            </>
                          )}
                        </Disclosure>
                      );
                    }
                  })}
              </div>
            ))}
            {/*//End of full navigation */}
          </div>
        </div>

        {/* Sidebar footer */}
        <div className="w-full p-4 border-t mt-5 border-t-gray-800 sticky bottom-0 bg-gray-900">
          <p className="text-gray-300 text-sm text-center">
            Powered by
            <a
              href={process.env.NEXT_PUBLIC_POWERED_BY_LINK}
              className="ml-1 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {process.env.NEXT_PUBLIC_POWERED_BY}
            </a>
          </p>
        </div>
      </nav>
    </aside>
  );
}
