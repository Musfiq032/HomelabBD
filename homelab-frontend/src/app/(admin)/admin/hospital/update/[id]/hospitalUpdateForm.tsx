"use client";

import { updateHospital } from "@/api-services/hospital/updateHospital";
import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import Textarea from "@/components/ui/form/Textarea";
import tagRevalidate from "@/lib/tagRevalidate";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

export default function HospitalUpdateForm({ data }: { data: any }) {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const router = useRouter()

  const [imagePreview, setImagePreview] = useState<string | null>(
    data?.imgURL
      ? `${process.env.NEXT_PUBLIC_API_URL}/uploads/${data?.imgURL}`
      : null
  );

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // setFormData({ ...formData, imgURL: file });

      // Preview the image
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };


  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const formDatas = new FormData();

      formDatas.append("status", formData.get("status") as string);
      formDatas.append("name", formData.get("name") as string);
      formDatas.append("address", formData.get("address") as string);
      formDatas.append("hospital", formData.get("imgURL") as File);

      const result = await updateHospital(data?._id, formDatas);
      if (result && result.success === true) {
        // Reset the form
        if (formRef.current) {
          formRef.current.reset();
        }

        await tagRevalidate("hospital");
        router.back();
      }
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { title: "active", value: "active" },
    { title: "deactive", value: "deactive" },
  ];

  return (
    <div className="border border-gray-200 rounded-lg p-6 shadow-lg bg-white">
      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">

        {/* Image Upload Section */}
        <div className="lg:col-span-1 col-span-2 flex flex-col items-center">
          <label
            htmlFor="imgURL"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Hospital Image
          </label>
          <div className="w-40 h-40 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Hospital Preview"
                className="object-contain w-full h-full"
              />
            ) : (
              <span className="text-gray-400 text-sm">No Image</span>
            )}
          </div>
          <input
            type="file"
            id="imgURL"
            name="imgURL"
            accept="image/*"
            onChange={handleImageChange}
            className="mt-4 text-sm text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        {/* Form Fields Section */}
        <div className="lg:col-span-1 col-span-2 grid gap-4">
          <Input
            type="text"
            name="name"
            label="Hospital Name*"
            defaultValue={data?.name}
          />
          <Select
            options={statusOptions}
            name="status"
            label="Status"
            defaultValue={data?.status}
          />
          <Textarea name='address' label='Address*' defaultValue={data?.address} />
        </div>

        {/* Action Buttons */}
        <div className="col-span-2 mt-4 flex items-center justify-end gap-4">
          <Button type="button" variant="danger" onClick={() => router.back()}>
            Back
          </Button>
          <Button type="submit" variant="primary" className="px-8" loading={loading}>
            Update
          </Button>
        </div>
      </form>
    </div>
  );

}
