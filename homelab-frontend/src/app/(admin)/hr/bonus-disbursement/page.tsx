"use client";

import { getAllBonusListsClient } from "@/api-services/bonus-list/getAllBonusListsClient";
import Button from "@/components/ui/button/Button";
import toastError from "@/helpers/toastError";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AsyncSelect from "react-select/async";

const Tabs = () => {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [bonusList, setBonusList] = useState<any>(null);
  const [activePath, setActivePath] = useState<any>(
    "/hr/bonus-disbursement/unpaid"
  );

  const tabs = [
    {
      id: "unpaid",
      label: "Unpaid Employees",
      path: "/hr/bonus-disbursement/unpaid",
    },
    {
      id: "paid",
      label: "Paid Employees",
      path: "/hr/bonus-disbursement/paid",
    },
  ];

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    const formData = new FormData(event.currentTarget);

    try {
      const bonus = (formData.get("bonus") ?? "") as string;
      if (!bonus) {
        toastError("No bonus found");
        return false;
      }
      const splitedBonus = bonus.split(",");
      const bonusName = splitedBonus[0];
      const amount = splitedBonus[1];
      const type = splitedBonus[2];

      router.push(
        `${activePath}?bonus=${bonusName?.trim()}&amount=${amount?.trim()}&type=${type?.trim()}`
      );
    } finally {
      setLoading(false);
    }
  };

  // Bonus List options fetch
  const loadBonusListOptions = async (inputValue: string) => {
    if (!inputValue.trim()) return []; // Return empty array for empty input
    try {
      // Fetch data from backend based on input value
      const { data: bonusLists } = await getAllBonusListsClient(
        `search=${inputValue}&fields=name amount type&limit=10&sort=-createdAt`
      );
      return bonusLists.map((bonusList: any) => ({
        label: `${bonusList?.name}, Amount: ${bonusList?.amount}, Type: ${bonusList?.type}`,
        value: `${bonusList?.name}, ${bonusList?.amount}, ${bonusList?.type}`,
      }));
    } catch (error) {
      toastError(error);
      return [];
    }
  };

  return (
    <div className="card">
      <div className="max-w-4xl mx-auto p-6 min-h-svh">
        {/* Tab Navigation */}
        <div className="flex border-b border-gray-300 mb-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActivePath(tab.path)}
              className={`px-4 py-2 font-medium -mb-px ${activePath === tab.path
                ? "text-blue-500 border-b-2 border-blue-500"
                : "text-gray-600 hover:text-blue-500 border-b-2 border-b-transparent"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-4 gap-2">
          <div className="col-span-3">
            <AsyncSelect
              isClearable={true}
              name="bonus"
              cacheOptions
              defaultOptions
              loadOptions={loadBonusListOptions}
              value={bonusList}
              onChange={(value: any) => setBonusList(value)}
              placeholder="Search for bonus..."
            />
          </div>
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
