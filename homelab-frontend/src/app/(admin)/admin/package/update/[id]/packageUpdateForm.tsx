"use client";

import { updatePackage } from "@/api-services/package/updatePackage";
import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import ReactSelect, { SelectInstance } from "react-select";
import tagRevalidate from "@/lib/tagRevalidate";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import CustomEditor from "@/components/CustomEditor";

const reactSelectStyles = {
  control: (baseStyles: any, state: any) => ({
    ...baseStyles,
    minHeight: "auto",
    color: "#18181B",
    padding: "0px",
    border: "1px solid #e5e7eb",
  }),
  indicatorsContainer: (provided: any) => ({
    ...provided,
    padding: "0px",
    minHeight: "auto",
  }),
  dropdownIndicator: (provided: any) => ({
    ...provided,
    padding: "0px 4px",
  }),
  menuList: (provided: any) => ({
    ...provided,
    padding: "0px",
    margin: "0px",
    maxHeight: "200px",
    overflowY: "auto",
  }),
  option: (provided: any, state: any) => ({
    ...provided,
    padding: "2px 4px",
    margin: "0px",
    fontSize: "14px",
  }),
}

export default function PackageUpdateForm({ data, hospitals, services, serviceGroups }: { data: any, hospitals: any, services: any, serviceGroups: any }) {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const serviceSelectRef = useRef<SelectInstance | null>(null);
  const [selectedServices, setSelectedServices] = useState<any>(data?.services.map((service: any) => service?._id) || []);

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
      formDatas.append("serviceGroup", formData.get("serviceGroup") as string);
      formDatas.append("description", formData.get("description") as string);
      // Append each selected service ID individually
      selectedServices.forEach((id: string) => {
        formDatas.append("services[]", id);
      });
      formDatas.append("discountPercentage", formData.get("discountPercentage") as string);
      formDatas.append("hospital", formData.get("hospital") as string);
      formDatas.append("package", formData.get("imgURL") as File);

      const result = await updatePackage(data?._id, formDatas);
      if (result && result.success === true) {
        // Reset the form
        if (formRef.current) {
          formRef.current.reset();
        }

        await tagRevalidate("package");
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

  const hospitalOptions = hospitals?.map((hospital: any) => ({ title: hospital?.name, value: hospital?._id })) || [];
  const serviceGroupOptions = serviceGroups?.map((item: any) => ({ title: item?.name, value: item?._id })) || [];

  const serviceOptions = services.map((item: any) => {
    return { label: item?.name, value: item?._id };
  });


  const handleServiceChange = (selectedOptions: any) => {
    const selectedValues = selectedOptions.map((option: any) => option.value);
    setSelectedServices(selectedValues || []);
  };

  return (
    <div className="border border-gray-200 rounded-lg p-6 shadow-lg bg-white">
      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">

        {/* Image Upload Section */}
        <div className="lg:col-span-1 col-span-2 flex flex-col items-center">
          <label
            htmlFor="imgURL"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Package Image
          </label>

          <div className="w-full h-48 bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Package Preview"
                className="object-cover w-full h-full"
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
          <Input type="text" name="name" label="Package Name*" defaultValue={data?.name} required />
          <Select options={serviceGroupOptions} name="serviceGroup" label="Category*" defaultValue={data?.serviceGroup?._id} required />
          <div>
            <label className="block text-sm font-semibold text-textPrimary mb-1" >Select Services</label>
            <ReactSelect
              ref={serviceSelectRef}
              defaultValue={serviceOptions.filter((option: any) => selectedServices.includes(option.value))}
              placeholder="Select Services"
              isClearable
              isMulti
              name="services"
              options={serviceOptions}
              onChange={handleServiceChange}
              styles={reactSelectStyles}
              className="2xl:text-base"
              required
            />
          </div>
          <Input type="number" name="discountPercentage" label="Discount %*" defaultValue={data?.discountPercentage} required />
          <Select options={hospitalOptions} name="hospital" label="Select Hospital*" defaultValue={data?.hospital?._id} />
          <Select
            options={statusOptions}
            name="status"
            label="Status"
            defaultValue={data?.status}
          />
        </div>


        <div className="col-span-2">
          <CustomEditor name="description" minHeight={300} value={data?.description} />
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
