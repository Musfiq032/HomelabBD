"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const tabs = [
    {
      id: "new",
      label: "✉️ নতুন SMS",
      path: "/user/marketing/sms-marketing",
    },
    {
      id: "history",
      label: "📜 SMS ইতিহাস",
      path: "/user/marketing/sms-marketing/history",
    },
    {
      id: "faq",
      label: "❓ FAQ",
      path: "/user/marketing/sms-marketing/faq",
    },
  ];

  return (
    <div className="card">
      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-300 bg-gray-100 rounded-t-lg p-2 pb-0 text-nowrap overflow-auto">
        {tabs.map((tab) => (
          <Link
            href={tab.path}
            key={tab.id}
            className={`md:px-6 px-2 py-2 2xl:text-lg text-sm font-medium rounded-t-lg transition duration-200
              ${pathname === tab.path
                ? "text-white bg-gradient-to-r from-blue-500 to-blue-600 shadow-lg"
                : "text-gray-700 hover:bg-blue-200"
              }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Page Content */}
      <div className="md:px-6 bg-white rounded-b-lg shadow-md">{children}</div>
    </div>
  );
}
