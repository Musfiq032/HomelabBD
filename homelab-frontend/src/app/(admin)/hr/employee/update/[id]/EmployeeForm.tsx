"use client";
import { updateEmployee } from "@/api-services/employee/updateEmployee";
import Button from "@/components/ui/button/Button";
import tagRevalidate from "@/lib/tagRevalidate";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { format } from "date-fns";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

const EmployeeForm = ({
  data,
  departments,
  designations,
}: {
  data: any;
  departments: any[];
  designations: any[];
}) => {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const router = useRouter();

  const [imagePreview, setImagePreview] = useState<string | null>(
    data?.imgURL || null
  );

  const genders = ["male", "female", "other"];
  const statuses = ["active", "deactive"];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // setFormData({ ...formData, imgPath: file });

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
      formDatas.append("gender", formData.get("gender") as string);
      formDatas.append("NID", formData.get("NID") as string);
      formDatas.append("email", formData.get("email") as string);
      formDatas.append("contactNo", formData.get("contactNo") as string);
      formDatas.append("address", formData.get("address") as string);
      formDatas.append("department", formData.get("department") as string);
      formDatas.append("designation", formData.get("designation") as string);
      formDatas.append(
        "dateOfJoining",
        formData.get("dateOfJoining") as string
      );
      formDatas.append("employee", formData.get("imgPath") as File);

      const result = await updateEmployee(data?.employeeId, formDatas);
      if (result && result.success === true) {
        // Reset the form
        if (formRef.current) {
          formRef.current.reset();
        }

        await tagRevalidate("employee");
        await tagRevalidate("salary");
        router.back();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 bg-white rounded-lg shadow-lg relative">
      <Button
        variant="danger"
        className="py-1 px-1.5 sm:py-1.5 sm:px-2 border-transparent absolute top-2 right-2 sm:top-4 sm:right-4"
        onClick={() => router.back()}
      >
        <XMarkIcon className="h-4 w-4 sm:h-5 sm:w-5" />
      </Button>

      <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 text-center border-b pb-2">
        Update Employee
      </h2>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6"
      >
        {/* Image Upload Section */}
        <div className="lg:col-span-1 col-span-3 flex flex-col items-center">
          <label
            htmlFor="imgPath"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Employee Image
          </label>
          <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden">
            {imagePreview ? (
              <Image
                src={imagePreview}
                alt="Employee Preview"
                className="object-cover w-full h-full"
                width={160}
                height={160}
              />
            ) : (
              <span className="text-gray-400 text-sm">No Image</span>
            )}
          </div>
          <input
            type="file"
            id="imgPath"
            name="imgPath"
            accept="image/*"
            onChange={handleImageChange}
            className="mt-4 text-xs sm:text-sm text-gray-900 file:mr-2 sm:file:mr-4 file:py-1 sm:file:py-2 file:px-2 sm:file:px-4 file:rounded-md file:border-0 file:text-xs sm:file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />

          {/* Salary Info */}
          <div className="text-start w-full p-4 sm:p-6 font-medium mt-2 sm:mt-0">
            <p className="text-sm sm:text-base font-medium text-[#065a78]">
              <span className="font-bold">Basic Salary: </span>
              {data?.baseSalary} ৳
            </p>
            <p className="text-sm sm:text-base font-medium text-[#065a78]">
              <span className="font-bold">Total Salary: </span>
              {data?.salary} ৳
            </p>
          </div>
        </div>

        {/* Form Fields */}
        <div className="lg:col-span-2 col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* Name - Full width */}
          <div className="sm:col-span-2">
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700"
            >
              Full Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              defaultValue={data?.name}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 sm:p-2.5 text-sm"
              placeholder="Enter full name"
              required
            />
          </div>

          {/* Gender */}
          <div>
            <label
              htmlFor="gender"
              className="block text-sm font-medium text-gray-700"
            >
              Gender
            </label>
            <select
              id="gender"
              name="gender"
              defaultValue={data?.gender}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 sm:p-2.5 text-sm"
              required
            >
              <option value="">Select gender</option>
              {genders.map((gender) => (
                <option key={gender} value={gender}>
                  {gender}
                </option>
              ))}
            </select>
          </div>

          {/* NID */}
          <div>
            <label
              htmlFor="NID"
              className="block text-sm font-medium text-gray-700"
            >
              NID
            </label>
            <input
              type="text"
              id="NID"
              name="NID"
              defaultValue={data?.NID}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 sm:p-2.5 text-sm"
              placeholder="Enter NID number"
            />
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              defaultValue={data?.email}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 sm:p-2.5 text-sm"
              placeholder="Enter email address"
            />
          </div>

          {/* Contact Number */}
          <div>
            <label
              htmlFor="contactNo"
              className="block text-sm font-medium text-gray-700"
            >
              Contact Number
            </label>
            <input
              type="text"
              id="contactNo"
              name="contactNo"
              defaultValue={data?.contactNo}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 sm:p-2.5 text-sm"
              placeholder="Enter contact number"
              required
            />
          </div>

          {/* Address - Full width */}
          <div className="sm:col-span-2">
            <label
              htmlFor="address"
              className="block text-sm font-medium text-gray-700"
            >
              Address
            </label>
            <textarea
              id="address"
              name="address"
              defaultValue={data?.address}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 sm:p-2.5 text-sm"
              placeholder="Enter address"
              rows={3}
            />
          </div>

          {/* Department */}
          <div>
            <label
              htmlFor="department"
              className="block text-sm font-medium text-gray-700"
            >
              Department
            </label>
            <select
              id="department"
              name="department"
              defaultValue={data?.department}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 sm:p-2.5 text-sm"
              required
            >
              <option value="">Select department</option>
              {departments?.map((data) => (
                <option key={data?.name} value={data?.name}>
                  {data?.name}
                </option>
              ))}
            </select>
          </div>

          {/* Designation */}
          <div>
            <label
              htmlFor="designation"
              className="block text-sm font-medium text-gray-700"
            >
              Designation
            </label>
            <select
              id="designation"
              name="designation"
              defaultValue={data?.designation}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 sm:p-2.5 text-sm"
              required
            >
              <option value="">Select designation</option>
              {designations?.map((data) => (
                <option key={data?.name} value={data?.name}>
                  {data?.name}
                </option>
              ))}
            </select>
          </div>

          {/* Date of Joining */}
          <div>
            <label
              htmlFor="dateOfJoining"
              className="block text-sm font-medium text-gray-700"
            >
              Date of Joining
            </label>
            <input
              type="date"
              id="dateOfJoining"
              name="dateOfJoining"
              defaultValue={format(data?.dateOfJoining, "yyyy-MM-dd")}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 sm:p-2.5 text-sm"
              required
            />
          </div>

          {/* Status */}
          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-gray-700"
            >
              Status
            </label>
            <select
              id="status"
              name="status"
              defaultValue={data?.status}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 sm:p-2.5 text-sm"
            >
              {statuses.map((data) => (
                <option key={data} value={data}>
                  {data}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <div className="col-span-3 mt-2 sm:mt-4">
          <Button
            type="submit"
            loading={loading}
            size="lg"
            className="w-full justify-center py-2 sm:py-3 rounded-md hover:bg-blue-600 focus:ring-4 focus:ring-blue-300"
            variant="primary"
          >
            Update Employee
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm;
