import Link from "next/link";
import React from "react";
import "core-js";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { FaSms, FaEnvelope, FaFacebook, FaYoutube } from "react-icons/fa";

const listItems = [
  {
    title: "📩 SMS মার্কেটিং",
    value: "/user/marketing/sms-marketing",
    roles: [
      "super_admin",
      "admin",
      "hr_admin",
      "account_admin",
      "rent_collector",
      "receptionist",
      "general_user",
    ],
    icon: <FaSms className="text-blue-500 text-xl" />,
    isActive: true,
  },
  {
    title: "📧 ইমেইল মার্কেটিং",
    value: "#",
    roles: [
      "super_admin",
      "admin",
      "hr_admin",
      "account_admin",
      "rent_collector",
      "receptionist",
      "general_user",
    ],
    icon: <FaEnvelope className="text-gray-400 text-xl" />,
    isActive: false,
  },
  {
    title: "📢 ফেসবুক মার্কেটিং",
    value: "#",
    roles: ["super_admin", "admin"],
    icon: <FaFacebook className="text-gray-400 text-xl" />,
    isActive: false,
  },
  {
    title: "🎥 ইউটিউব মার্কেটিং",
    value: "#",
    roles: ["super_admin", "admin"],
    icon: <FaYoutube className="text-gray-400 text-xl" />,
    isActive: false,
  },
];

export default async function MarketingModule() {
  const user = await getUserServer();

  if (!user) {
    redirect("/");
  }

  // ব্যবহারকারীর রোল অনুযায়ী ফিল্টার করা
  const filteredItemsByRole = listItems.filter(
    (item: any) => !item.roles || item.roles.includes(user.role)
  );

  return (
    <div className="card pb-6">
      {/* Header Section */}
      <div className="border-b border-gray-200 2xl:p-5 p-4 bg-gray-100 rounded-t-lg">
        <h2 className="font-bold 2xl:text-2xl text-xl text-gray-800">
          🏆 মার্কেটিং ক্যাটাগরি নির্বাচন করুন
        </h2>
      </div>

      {/* Marketing List Section */}
      <div className="grid xl:grid-cols-3 gap-6 p-6">
        <div className="rounded-md border shadow-sm w-full col-span-1 bg-white">
          <ul className="max-h-[70vh] overflow-y-auto divide-y divide-gray-200">
            {filteredItemsByRole.map((item) => (
              <li key={item.value} className="hover:bg-gray-100 transition">
                <div className="flex items-center p-4">
                  {item.icon}
                  <input
                    type="radio"
                    name="list"
                    id={item.value}
                    className="hidden"
                    disabled={!item.isActive}
                  />
                  <label
                    htmlFor={item.value}
                    className={`ml-3 text-lg font-semibold flex-grow ${item.isActive ? "text-gray-800 cursor-pointer" : "text-gray-400"
                      }`}
                  >
                    {item.title}
                  </label>
                  <Link
                    href={item.isActive ? item.value : "#"}
                    className={`px-4 py-1 text-sm rounded ${item.isActive
                      ? "bg-blue-500 text-white hover:bg-blue-600"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      }`}
                  >
                    {item.isActive ? "প্রবেশ করুন" : "বন্ধ"}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
