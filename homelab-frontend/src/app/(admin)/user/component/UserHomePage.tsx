'use client'

import Link from "next/link";
import Image from "next/image";
import avatar from "../../../../../public/icon/user.png";
import assign from "../../../../../public/icon/assign.png";
import healthcare from "../../../../../public/icon/healthcare.png";
import bill from "../../../../../public/icon/bill.png";
import accounting from "../../../../../public/icon/accounting.png";
import patient from "../../../../../public/icon/patient.png";
import dashboard from "../../../../../public/icon/dashboard.png";
import hrManager from "../../../../../public/icon/hr-manager.png";
import marketing from "../../../../../public/icon/marketing.png";
import order from "../../../../../public/icon/order.png";
import reports from "../../../../../public/icon/report.png";
import diagnosticReport from "../../../../../public/icon/diagnostic-report.png";
import diagnosticReportDelivery from "../../../../../public/icon/diagnostic-report-delivery.png";
import prescription from "../../../../../public/icon/prescription.png";
import feedback from "../../../../../public/icon/feedback.png";
import users from "../../../../../public/icon/users.png";
import "core-js";
import { markAsReadNotification } from "@/api-services/notification/markAsReadNotificationClient.";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";

export default function UserHomePage({ notifications, user }: { notifications: any, user: any }) {
    const router = useRouter();


    const items = [
        {
            img: dashboard,
            text: "Dashboard",
            link: "/user/dashboard",
            roles: ["super_admin", "admin", "hr_admin", "account_admin"],
            permissions: ["dashboard-management"],
        },
        {
            img: prescription,
            text: "Prescription",
            link: "/user/prescription",
            roles: ["super_admin", "admin", "hr_admin", "account_admin", "rent_collector"],
            permissions: ["prescription-management"],
        },
        {
            img: diagnosticReport,
            text: "Diagnostic Report",
            link: "/user/diagnostic-report",
            roles: ["super_admin", "admin", "hr_admin", "account_admin", "rent_collector", "report_processor"],
            permissions: ["report-management"],
        },
        {
            img: diagnosticReportDelivery,
            text: "Report Dispatch",
            link: "/user/undispatched-report",
            roles: ["super_admin", "admin", "hr_admin", "account_admin", "rent_collector", "report_processor"],
            permissions: ["report-management"],
        },
        {
            img: avatar,
            text: "User Profile",
            link: "/user/profile",
        },
        {
            img: assign,
            text: "Assigned Provider",
            link: "/user/assigned-provider",
            roles: ["super_admin", "admin", "account_admin", "rent_collector"],
            permissions: ["assigned-provider"],
        },
        {
            img: bill,
            text: "Diagnostic Billing",
            link: "/user/order/create",
            roles: ["super_admin", "admin", "account_admin", "rent_collector"],
            permissions: ["create-service-bill"],
        },
        {
            img: reports,
            text: "Reports & Printing",
            link: "/user/reports-&-printing",
            roles: ["super_admin", "admin", "account_admin", "rent_collector", "hr_admin"],
        },
        {
            img: order,
            text: "Order",
            link: "/user/order",
            roles: ["super_admin", "admin", "account_admin", "rent_collector"],
            permissions: ["create-service-bill"],
        },
        {
            img: feedback,
            text: "User Feedback",
            link: "/user/user-feedback",
            roles: ["super_admin", "admin", "account_admin", "rent_collector", "hr_admin"],
            permissions: ["feedback-management"],
        },
        {
            img: accounting,
            text: "Accounts",
            link: "/user/accounts",
            roles: ["super_admin", "admin", "account_admin"],
        },
        {
            img: healthcare,
            text: "Services",
            link: "/user/services",
            roles: ["super_admin", "admin", "hr_admin", "account_admin", "rent_collector"],
        },
        {
            img: patient,
            text: "Patients",
            link: "/user/patients",
        },
        {
            img: hrManager,
            text: "HR Management",
            link: "/hr/dashboard",
            roles: ["super_admin", "admin", "hr_admin", "account_admin"],
            permissions: ["hr-management"],
        },
        {
            img: marketing,
            text: "Marketing",
            link: "/user/marketing",
            roles: ["super_admin", "admin", "hr_admin", "account_admin", "rent_collector"],
            permissions: ["marketing-management"],
        },
        {
            img: users,
            text: "Users",
            link: "/user/user",
            roles: ["super_admin", "admin", "hr_admin", "account_admin", "rent_collector"],
        },
    ];

    const filteredItems = items
        .sort((a, b) => a.text.localeCompare(b.text))
        .filter(
            (item) =>
                (!item.roles || item.roles.includes(user.role)) &&
                (!item.permissions ||
                    item.permissions.some((perm) => user?.permission.includes(perm)))
        );

    const handleNotification = async (id: any, link: any, readStatus: any) => {
        if (readStatus === 'unread') {
            await markAsReadNotification(id)
        }
        if (link) {
            router.push(link)
        }
    }

    return (
        <div className="min-h-[calc(100vh-80px)] bg-gray-50 2xl:-mx-4 -mx-3">
            {/* Header */}
            <div className="bg-[url('/image/welcome-bg-green.webp')] bg-cover bg-no-repeat -mt-4 relative min-h-[180px]">
                <div className="absolute w-full h-full top-0 left-0  bg-linear-to-t from-black/0 to-black/70"></div>
                <div className="flex justify-between items-center max-w-6xl mx-auto px-4 py-6 text-white  relative z-10">
                    <div>
                        <h1 className="2xl:text-3xl text-2xl font-medium text-shadow-2xs">Welcome, {user.name}</h1>
                        <p className="text-shadow">Select an option below</p>
                    </div>
                    <div className="flex items-center space-x-3">
                        {notifications?.some((n: any) => n.readStatus === "unread") && (
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        )}
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center overflow-hidden">
                            {user.avatar ? (
                                <Image src={user.avatar} alt="User avatar" width={32} height={32} />
                            ) : (
                                <span className="text-sm text-gray-600">{user.name.charAt(0)}</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-6 -mt-20 relative z-10">
                {/* Dashboard Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-8">
                    {filteredItems.map((item, index) => (
                        <Link key={index} href={item.link}>
                            <div className="p-4 bg-white rounded-lg border border-gray-200 hover:bg-blue-100 hover:border-blue-300 hover:shadow-sm transition-all h-full flex flex-col items-center shadow">
                                <div className="w-10 h-10 mb-2 flex items-center justify-center bg-gray-100 rounded p-1">
                                    <Image
                                        src={item.img}
                                        alt={item.text}
                                        width={28}
                                        height={28}
                                        className="object-contain"
                                    />
                                </div>
                                <h3 className="text-sm font-medium text-gray-700 text-center">{item.text}</h3>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Recent Activity */}
                {notifications?.length > 0 && (
                    <div className="bg-white rounded-lg border border-gray-200">
                        <div className="p-3 border-b border-gray-200">
                            <h2 className="font-medium text-gray-800">Recent Activity</h2>
                        </div>
                        <div className="divide-y divide-gray-200 max-h-96 overflow-auto">
                            {notifications?.map((notification: any, index: number) => (
                                <button onClick={async () => await handleNotification(notification?._id, notification?.link, notification?.readStatus)} key={index} className={`p-3 block w-full ${notification?.link ? 'cursor-pointer hover:bg-gray-100' : 'cursor-default'}`}>
                                    <div className="flex items-start">
                                        <div className={`mr-2 mt-1 flex-shrink-0 w-2 h-2 rounded-full ${notification?.readStatus === "unread" ? "bg-blue-500" : "bg-gray-300"}`}></div>
                                        <div className="text-start">
                                            <p className="text-sm text-gray-800">{notification?.message}</p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {formatDistanceToNow(
                                                    new Date(notification?.createdAt),
                                                    { addSuffix: true }
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Footer */}
                <footer className="mt-6 text-center text-xs text-gray-400">
                    Powered by{" "}
                    <a
                        target="_blank"
                        className="underline hover:text-primary"
                        href={process.env.NEXT_PUBLIC_POWERED_BY_LINK}
                    >
                        {process.env.NEXT_PUBLIC_POWERED_BY}
                    </a>
                </footer>
            </div>
        </div>
    );
}