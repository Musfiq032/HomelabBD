"use client";

import { updateCoupon } from "@/api-services/coupon/updateCoupon";
import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import Textarea from "@/components/ui/form/Textarea";
import convertStringToNumber from "@/helpers/convertStringToNumber";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import tagRevalidate from "@/lib/tagRevalidate";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

export default function CouponUpdateForm({
  data,
}: {
  data: any;
}) {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const router = useRouter();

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
        isActive: formData.get("isActive") === 'true' ? true : false,
      };



      const nonEmptyPayload = removeEmptyFields(payload);
      nonEmptyPayload.isActive = (formData.get("isActive") === 'true' ? true : false) as never

      const result = await updateCoupon(data?._id, nonEmptyPayload);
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


  const statusOptions = [
    { title: "active", value: true },
    { title: "deactive", value: false },
  ];

  const typeOptions = [
    { title: "percent", value: "percent" },
    { title: "flat", value: "flat" },
  ];


  return (
    <div className="border border-gray-200 rounded-lg p-4 shadow">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="grid 2xl:space-y-4 space-y-3"
      >
        <div className="grid grid-cols-2 2xl:gap-4 gap-3">
          <Input type="text" name="code" label="Coupon Code*" defaultValue={data?.code} required />
          <Select
            options={statusOptions}
            name="isActive"
            label="Active Status"
            defaultValue={data?.isActive}
          />
          <Select
            options={typeOptions}
            name="type"
            label="Coupon Type*"
            defaultValue={data?.type}
          />
          <Input type="number" name="value" label="Value*" defaultValue={data?.value} required />
          <Input type="number" name="maxDiscount" label="Max Discount Amount" defaultValue={data?.maxDiscount} />
          <Input type="number" name="minOrderAmount" label="Min OrderA mount" defaultValue={data.minOrderAmount} />
          <Input type="Date" name="validFrom" label="Valid From" defaultValue={data?.validFrom ? format(new Date(data?.validFrom), "yyyy-MM-dd") : ""} />
          <Input type="Date" name="validTo" label="Valid To" defaultValue={data?.validTo ? format(new Date(data?.validTo), "yyyy-MM-dd") : ""} />
          <Input type="number" name="globalLimit" label="global Limit" defaultValue={data?.globalLimit} />
          <Input type="number" name="userLimit" label="user Limit" defaultValue={data?.userLimit} />
          <div className="col-span-2">
            <Textarea name="description" label="Description" defaultValue={data?.description} />
          </div>
        </div>
        <div className="text-right flex items-center justify-end gap-2">
          <Button type="reset" variant="danger" onClick={() => router.back()}>
            Back
          </Button>
          <Button
            type="submit"
            className="px-10"
            variant="primary"
            loading={loading}
          >
            Update
          </Button>
        </div>
      </form>
    </div>
  );
}
