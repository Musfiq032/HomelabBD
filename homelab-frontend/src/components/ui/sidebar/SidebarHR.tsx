"use client";

import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import { SquaresPlusIcon, UsersIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import logo from "../../../../public/logo.png";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GiReceiveMoney, GiTakeMyMoney } from "react-icons/gi";
import { BsTags } from "react-icons/bs";
import { PiTreeStructure } from "react-icons/pi";
import { HiArrowsUpDown } from "react-icons/hi2";
import { TbReport } from "react-icons/tb";

const navigations = [
  {
    heading: "MENU",
    headingClassName: "pl-4 pt-2 pb-4",
    navItems: [
      { name: "Dashboard", href: "/hr/dashboard", icon: SquaresPlusIcon },
      { name: "Employee", href: "/hr/employee", icon: UsersIcon },
      { name: "Department", href: "/hr/department", icon: PiTreeStructure },
      { name: "Designation", href: "/hr/designation", icon: BsTags },
      {
        group: "Salary",
        items: [
          {
            name: "Salary Disbursement",
            href: "/hr/salary-disbursement",
          },
        ],
        icon: GiReceiveMoney,
      },
      {
        group: "Bonus",
        items: [
          {
            name: "Bonus Disbursement",
            href: "/hr/bonus-disbursement",
          },
          {
            name: "Bonus List",
            href: "/hr/bonus-list",
          },
        ],
        icon: GiTakeMyMoney,
      },
      {
        group: "Increment / Decrement",
        items: [
          {
            name: "Salary Increment",
            href: "/hr/salary-increment",
          },
          {
            name: "Salary Decrement",
            href: "/hr/salary-decrement",
          },
        ],
        icon: HiArrowsUpDown,
      },
    ],
  },
  {
    heading: "REPORTS",
    headingClassName: "pl-4 pt-4 pb-2",
    navItems: [
      {
        name: "Reports & printing",
        href: "/hr/reports-&-printing",
        icon: TbReport,
      },
    ],
  },
];

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

export default function SidebarHR({
  handleSidebarCollapsed,
  handleForceSidebarCollapsed,
}: {
  handleSidebarCollapsed?: any;
  handleForceSidebarCollapsed?: any;
}) {
  const pathname = usePathname();

  return (
    <aside>
      <nav className="h-screen bg-white text-gray-800 shadow-lg overflow-auto flex flex-col justify-between scrollbar-thumb-gray-300 scrollbar-track-gray-100 scrollbar-thin border-r border-r-gray-300">
        <div>
          <div className="p-3 top-0 sticky z-[999] border-b border-gray-200 bg-white">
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
                className="rounded-full size-9 grid place-items-center bg-gray-300 xl:hidden"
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
            {/* Full navigation start */}
            {navigations.map((nav: any, index: number) => (
              <div key={index}>
                <p
                  className={`${nav?.headingClassName
                    ? nav?.headingClassName
                    : "pl-4 pt-6 pb-2"
                    } text-gray-500`}
                >
                  {nav?.heading}
                </p>
                {nav.navItems.map((item: any, index: number) => {
                  if (!item.group) {
                    return (
                      <Link
                        key={index}
                        href={item.href}
                        className={
                          pathname.startsWith(item.href)
                            ? "flex items-center 2xl:py-1.5 py-1 px-4 bg-gradient-to-r from-gray-50 to-gray-300 text-gray-909"
                            : "flex items-center 2xl:py-1.5 py-1 px-4 transition duration-200 hover:bg-gradient-to-r from-gray-50 to-gray-300 hover:text-gray-900"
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
                            <DisclosureButton className="w-full 2xl:py-1.5 py-1 px-4 flex justify-between leading-7 transition duration-200 hover:bg-gradient-to-r from-gray-50 to-gray-300 hover:text-gray-900">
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
                                  "size-5 flex-none mt-1 text-gray-400"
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
                                    pathname.startsWith(item.href)
                                      ? "block pl-4 py-0.5 text-sm leading-7 bg-gradient-to-r from-gray-50 to-gray-300 text-gray-900 border-l border-l-gray-300"
                                      : "block pl-4 py-0.5 text-sm leading-7 transition duration-200 hover:bg-gradient-to-r from-gray-50 to-gray-300 text-gray-700 hover:text-gray-900 border-l border-l-gray-300"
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
            {/* End of full navigation */}
          </div>
        </div>

        {/* Sidebar footer */}
        <div className="w-full p-4 border-t mt-5 border-t-gray-200 sticky bottom-0 bg-gray-50">
          <p className="text-gray-500 text-sm text-center">
            Powered by
            <a
              href={process.env.NEXT_PUBLIC_POWERED_BY_LINK}
              className="ml-1 hover:underline text-gray-700"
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
