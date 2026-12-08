"use client";

import { createCoupon } from "@/api-services/coupon/createCoupon";
import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import Textarea from "@/components/ui/form/Textarea";
import convertStringToNumber from "@/helpers/convertStringToNumber";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import tagRevalidate from "@/lib/tagRevalidate";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

export default function CouponForm() {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const router = useRouter();

  const typeOptions = [
    { title: "percent", value: "percent" },
    { title: "flat", value: "flat" },
  ];

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    try {

      const value = formData.get("value") as string;
      const maxDiscount = formData.get("maxDiscount") as string;
      const minOrderAmount = formData.get("minOrderAmount") as string;
      const globalLimit = formData.get("globalLimit") as string;
      const userLimit = formData.get("userLimit") as string;


      const valueAsNumber: number = convertStringToNumber(value);
      const maxDiscountAsNumber: number = convertStringToNumber(maxDiscount);
      const minOrderAmountAsNumber: number = convertStringToNumber(minOrderAmount);
      const globalLimitAsNumber: number = convertStringToNumber(globalLimit);
      const userLimitAsNumber: number = convertStringToNumber(userLimit);

      const payload = {
        code: (formData.get("code") ?? "") as string,
        type: (formData.get("type") ?? "") as string,
        value: valueAsNumber,
        maxDiscount: maxDiscountAsNumber,
        minOrderAmount: minOrderAmountAsNumber,
        globalLimit: globalLimitAsNumber,
        userLimit: userLimitAsNumber,
        validFrom: (formData.get("validFrom") ?? "") as string,
        validTo: (formData.get("validTo") ?? "") as string,
        description: (formData.get("description") ?? "") as string,
      };

      const nonEmptyPayload = removeEmptyFields(payload);
      const result = await createCoupon(nonEmptyPayload);
      if (result && result.success === true) {
        // Reset the form
        if (formRef.current) {
          formRef.current.reset();
        }
        await tagRevalidate("coupon");
        router.back();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 shadow">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="grid 2xl:space-y-4 space-y-3"
      >

        <div className="grid grid-cols-2 2xl:gap-4 gap-3">
          <div className="col-span-2">
            <Input type="text" name="code" label="Coupon Code*" required />
          </div>
          <Select
            options={typeOptions}
            name="type"
            label="Coupon Type*"
          />
          <Input type="number" name="value" label="Value*" required />
          <Input type="number" name="maxDiscount" label="Max Discount Amount" />
          <Input type="number" name="minOrderAmount" label="Min Order Amount" />
          <Input type="Date" name="validFrom" label="Valid From" />
          <Input type="Date" name="validTo" label="Valid To" />
          <Input type="number" name="globalLimit" label="global Limit" />
          <Input type="number" name="userLimit" label="user Limit" />
          <div className="col-span-2">
            <Textarea name="description" label="Description" />
          </div>
        </div>


        <div className="text-right flex gap-2 items-center justify-end">
          <Button type="reset" variant="danger" onClick={() => router.back()}>
            Back
          </Button>
          <Button
            type="submit"
            variant="primary"
            className="px-10"
            loading={loading}
          >
            Create
          </Button>
        </div>
      </form>
    </div>
  );
}
