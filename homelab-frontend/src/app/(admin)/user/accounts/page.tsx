"use client";

import { getUser } from "@/lib/getUser";
import Link from "next/link";
import { redirect, useRouter } from "next/navigation";
import {
  CurrencyDollarIcon,
  ReceiptRefundIcon,
  ReceiptPercentIcon,
  DocumentIcon,
  DocumentCheckIcon,
  ChartBarIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import Button from "@/components/ui/button/Button";
import { BadgeDollarSignIcon, DollarSignIcon } from "lucide-react";

const listItems = [
  { title: "Expense", value: "/user/expense", icon: <CurrencyDollarIcon className="w-4 h-4" /> },
  { title: "Unpaid Commission", value: "/user/unpaid-commission", icon: <ReceiptRefundIcon className="w-4 h-4" /> },
  { title: "Paid Commission", value: "/user/paid-commission", icon: <ReceiptPercentIcon className="w-4 h-4" /> },
  { title: "Unpaid Provider Bill", value: "/user/unpaid-provider-bill", icon: <DocumentIcon className="w-4 h-4" /> },
  { title: "Paid Provider Bill", value: "/user/paid-provider-bill", icon: <DocumentCheckIcon className="w-4 h-4" /> },
  { title: "Unpaid Hospital Bill", value: "/user/unpaid-hospital-bill", icon: <DollarSignIcon className="w-4 h-4" /> },
  { title: "Paid Hospital Bill", value: "/user/paid-hospital-bill", icon: <BadgeDollarSignIcon className="w-4 h-4" /> },
  // Additional menu items can be added here
  // { title: "Payments", value: "/user/payments", icon: <CreditCardIcon className="w-4 h-4" /> },
  // { title: "Invoices", value: "/user/invoices", icon: <BanknotesIcon className="w-4 h-4" /> },
  { title: "Reports", value: "/user/reports-&-printing", icon: <ChartBarIcon className="w-4 h-4" /> },
  // { title: "Tax Calculator", value: "/user/tax-calculator", icon: <CalculatorIcon className="w-4 h-4" /> },
  // { title: "Transfers", value: "/user/transfers", icon: <ArrowsRightLeftIcon className="w-4 h-4" /> },
];

export default function Accounts() {
  const user = getUser();
  const router = useRouter()

  const allowedRoles = new Set(["super_admin", "admin", "account_admin"]);
  if (!allowedRoles.has(user!?.role)) {
    redirect("/");
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden max-w-6xl mx-auto">
      <div className="px-6 py-5 border-b flex justify-between items-center">
        <div>
          <h2 className="font-bold text-xl text-gray-800">Accounts Management</h2>
          <p className="text-sm text-gray-600 mt-1">Manage financial operations</p>
        </div>
        <Button
          type="button"
          variant="danger"
          className="py-1.5 px-2 border-transparent cursor-pointer"
          onClick={() => router.back()}
        >
          <XMarkIcon className="h-5 w-5" />
        </Button>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {listItems.map((item) => (
            <Link
              key={item.value}
              href={item.value}
              className="group block border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 overflow-hidden"
            >
              <div className="p-4 flex items-start space-x-3">
                <div className="p-2 rounded-md bg-blue-100 text-blue-600 group-hover:bg-blue-200 group-hover:text-blue-700">
                  {item.icon}
                </div>
                <div>
                  <h3 className="font-medium text-gray-800 group-hover:text-blue-700">{item.title}</h3>
                  <span className="text-xs text-gray-500 group-hover:text-blue-600 mt-1 block">View details</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}