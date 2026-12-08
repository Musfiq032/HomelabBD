"use client";

import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import toastError from "@/helpers/toastError";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { useState } from "react";

const Tabs = () => {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [activePath, setActivePath] = useState<any>(
    "/hr/salary-disbursement/unpaid"
  );

  const tabs = [
    {
      id: "unpaid",
      label: "Unpaid Employees",
      path: "/hr/salary-disbursement/unpaid",
    },
    {
      id: "paid",
      label: "Paid Employees",
      path: "/hr/salary-disbursement/paid",
    },
    { id: "due", label: "Due Employees", path: "/hr/salary-disbursement/due" },
  ];

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const monthsArray = [
      "january",
      "february",
      "march",
      "april",
      "may",
      "june",
      "july",
      "august",
      "september",
      "october",
      "november",
      "december",
    ];

    const formData = new FormData(event.currentTarget);

    try {
      const date = (formData.get("month") ?? "") as string;
      if (!date) {
        toastError("Please select month");
        return false;
      }
      const splitedDate = date.split("-");
      const year = splitedDate[0];
      const month = Number(splitedDate[1]);
      const monthAsText = monthsArray[month - 1]; //get the array by index

      router.push(`${activePath}?month=${monthAsText}&year=${year}`);
    } finally {
      setLoading(false);
    }
  };

  const lastMonth = new Date();
  lastMonth.setMonth(lastMonth.getMonth() - 1);

  return (
    <div className="card">
      <div className="max-w-4xl mx-auto p-6">
        {/* Tab Navigation */}
        <div className="flex border-b border-gray-300 mb-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActivePath(tab.path)}
              className={`px-4 py-2 font-medium -mb-px ${
                activePath === tab.path
                  ? "text-blue-500 border-b-2 border-blue-500"
                  : "text-gray-600 hover:text-blue-500 border-b-2 border-b-transparent"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-4 gap-2">
          <Input
            type="month"
            name="month"
            inlineClassName="col-span-3 h-full"
            className="h-full"
            defaultValue={format(lastMonth, "yyyy-MM")}
          />
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            className="justify-center"
          >
            Show result
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Tabs;
