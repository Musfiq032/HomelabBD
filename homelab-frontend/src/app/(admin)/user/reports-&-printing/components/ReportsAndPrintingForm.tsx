"use client";

import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import toastError from "@/helpers/toastError";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import "core-js";
import { format } from "date-fns";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import {
  DocumentTextIcon,
  CurrencyDollarIcon,
  ReceiptRefundIcon,
  ChartBarIcon,
  PuzzlePieceIcon,
  Squares2X2Icon,
  CalculatorIcon,
  ClipboardDocumentCheckIcon,
  BanknotesIcon,
  BeakerIcon,
  UserPlusIcon,
  UsersIcon
} from "@heroicons/react/24/solid";

const listItems = [
  {
    title: "Assign provider",
    value: "/user/reports-&-printing/assign-provider",
    icon: <UserPlusIcon className="w-5 h-5 text-blue-500" />,
    roles: [
      "admin",
      "super_admin",
      "account_admin",
      "hr_admin",
      "rent_collector",
    ],
  },
  {
    title: "Hospital Bill Payment",
    value: "/user/reports-&-printing/hospital-bill",
    icon: <CurrencyDollarIcon className="w-5 h-5 text-red-500" />,
    roles: [
      "admin",
      "super_admin",
      "account_admin",
      "hr_admin",
    ],
  },
  {
    title: "Assign provider payment",
    value: "/user/reports-&-printing/assign-provider-payment",
    icon: <CurrencyDollarIcon className="w-5 h-5 text-red-500" />,
    roles: ["admin", "super_admin", "account_admin"],
  },
  {
    title: "Orders report",
    value: "/user/reports-&-printing/order-report",
    icon: <DocumentTextIcon className="w-5 h-5 text-blue-500" />,
    roles: [
      "admin",
      "super_admin",
      "account_admin",
      "hr_admin",
      "rent_collector",
    ],
  },
  {
    title: "Order Report (Referral wise)",
    value: "/user/reports-&-printing/order-report-referral-wise",
    icon: <UsersIcon className="w-5 h-5 text-blue-500" />,
    roles: [
      "admin",
      "super_admin",
      "account_admin",
      "hr_admin",
      "rent_collector",
    ],
  },
  {
    title: "Orders report (Payment wise)",
    value: "/user/reports-&-printing/order-report-payment-wise",
    icon: <CurrencyDollarIcon className="w-5 h-5 text-green-500" />,
    roles: [
      "admin",
      "super_admin",
      "account_admin",
      "hr_admin",
      "rent_collector",
    ],
  },
  {
    title: "Orders report (Refund wise)",
    value: "/user/reports-&-printing/order-report-refund-wise",
    icon: <ReceiptRefundIcon className="w-5 h-5 text-red-500" />,
    roles: [
      "admin",
      "super_admin",
      "account_admin",
      "hr_admin",
      "rent_collector",
    ],
  },
  {
    title: "Service wise summary",
    value: "/user/reports-&-printing/service-wise-summary",
    icon: <ChartBarIcon className="w-5 h-5 text-purple-500" />,
    roles: [
      "admin",
      "super_admin",
      "hr_admin",
      "account_admin",
      "rent_collector",
    ],
  },
  {
    title: "Service wise order",
    value: "/user/reports-&-printing/service-wise-order",
    icon: <PuzzlePieceIcon className="w-5 h-5 text-yellow-500" />,
    roles: [
      "admin",
      "super_admin",
      "hr_admin",
      "account_admin",
      "rent_collector",
    ],
  },
  {
    title: "Service division wise summary",
    value: "/user/reports-&-printing/service-division-wise-summary",
    icon: <Squares2X2Icon className="w-5 h-5 text-indigo-500" />,
    roles: [
      "admin",
      "super_admin",
      "hr_admin",
      "account_admin",
      "rent_collector",
    ],
  },
  {
    title: "Service group wise summary",
    value: "/user/reports-&-printing/service-group-wise-summary",
    icon: <Squares2X2Icon className="w-5 h-5 text-pink-500" />,
    roles: [
      "admin",
      "super_admin",
      "hr_admin",
      "account_admin",
      "rent_collector",
    ],
  },
  {
    title: "Income Statement",
    value: "/user/reports-&-printing/income-statement",
    icon: <CalculatorIcon className="w-5 h-5 text-emerald-500" />,
    roles: [
      "admin",
      "super_admin",
      "account_admin",
    ],
  },
  {
    title: "Expense",
    value: "/user/reports-&-printing/expense",
    icon: <BanknotesIcon className="w-5 h-5 text-rose-500" />,
    roles: ["admin", "super_admin", "account_admin"],
  },
  {
    title: "Diagnostic reports",
    value: "/user/reports-&-printing/diagnostic-report",
    icon: <BeakerIcon className="w-5 h-5 text-cyan-500" />,
    roles: [
      "admin",
      "super_admin",
      "hr_admin",
      "account_admin",
      "rent_collector",
    ],
  },
  {
    title: "Commissions",
    value: "/user/reports-&-printing/commission",
    icon: <ClipboardDocumentCheckIcon className="w-5 h-5 text-amber-500" />,
    roles: ["admin", "super_admin", "account_admin"],
  },
];

export default function ReportsAndPrintingForm({ user }: { user: any }) {
  const [selectedValue, setSelectedValue] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  // sorted alphabetically
  const sortedItems = listItems.sort((a, b) => a.title.localeCompare(b.title));

  // filter by user role and search term
  const filteredItems = sortedItems.filter((item: any) =>
    item.roles.includes(user?.role) &&
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleInputChange = (value: any) => {
    setSelectedValue(value);
  };

  const startDateTime = () => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return format(now, "yyyy-MM-dd'T'HH:mm");
  };

  const handleSubmit = async (formData: FormData) => {
    const date1 = new Date(formData.get("startDate") as any);
    const date2 = new Date(formData.get("endDate") as any);

    if (!selectedValue) {
      toastError("Please select a report");
    } else if (!formData.get("startDate") || !formData.get("endDate")) {
      toastError("Please enter valid dates");
    } else if (date1.getTime() > date2.getTime()) {
      toastError("End date cannot be before start date");
    } else {
      const list = selectedValue;

      const startDateString = `${formData.get("startDate")}:00.000Z`;
      const endDateString = `${formData.get("endDate")}:59.999Z`;

      const startDate = new Date(startDateString);
      const endDate = new Date(endDateString);

      startDate.setHours(startDate.getHours() - 6);
      startDate.setSeconds(0);
      startDate.setMilliseconds(0);

      endDate.setHours(endDate.getHours() - 6);
      endDate.setSeconds(59);
      endDate.setMilliseconds(999);

      const startDateToISOString = startDate.toISOString();
      const endDateToISOString = endDate.toISOString();

      router.push(
        `${list}?startDate=${startDateToISOString}&endDate=${endDateToISOString}`
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4">
      <form action={handleSubmit}>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <Button
              type="button"
              variant="ghost"
              className="p-2 rounded-full hover:bg-gray-100"
              onClick={() => router.back()}
            >
              <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
            </Button>
            <h2 className="text-2xl font-bold text-gray-800">
              Reports & Printing
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Report List Panel */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <Input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e: any) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="overflow-y-auto max-h-[calc(100vh-220px)]">
              {filteredItems.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                  {filteredItems.map((item) => (
                    <li key={item.value} className={`hover:bg-blue-100 ${selectedValue === item.value ? 'bg-blue-100' : 'bg-white'}`}>
                      {/* <li key={item.value} className="hover:bg-gray-50"> */}
                      <label className="flex items-center px-3 py-1 cursor-pointer">
                        <input
                          type="radio"
                          name="list"
                          id={item.value}
                          className="hidden peer"
                          onChange={() => handleInputChange(item.value)}
                          checked={selectedValue === item.value}
                        />
                        <div className="flex items-center space-x-2 w-full">
                          <div className={`p-1 rounded-lg bg-gray-100`}>
                            {item.icon}
                          </div>
                          <span className={`text-sm font-medium ${selectedValue === item.value ? 'text-blue-600' : 'text-gray-700'}`}>
                            {item.title}
                          </span>
                        </div>
                      </label>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-4 text-center text-gray-500">
                  No reports found matching your criteria
                </div>
              )}
            </div>
          </div>

          {/* Date Selection Panel */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Date Range Selection
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <Input
                    type="datetime-local"
                    name="startDate"
                    defaultValue={startDateTime()}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <Input
                    type="datetime-local"
                    name="endDate"
                    defaultValue={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="flex justify-end w-full">
                <Button
                  type="submit"
                  variant="primary"
                  className="px-6 py-2.5 w-full justify-center"
                  disabled={!selectedValue}
                >
                  Generate Report
                </Button>
              </div>
            </div>

            {/* Selected Report Preview (optional) */}
            {selectedValue && (
              <div className="mt-6 bg-blue-50 rounded-xl p-4 border border-blue-100">
                <h4 className="text-sm font-semibold text-blue-800 mb-2">
                  Selected Report
                </h4>
                <p className="text-sm text-blue-600">
                  {listItems.find(item => item.value === selectedValue)?.title}
                </p>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}