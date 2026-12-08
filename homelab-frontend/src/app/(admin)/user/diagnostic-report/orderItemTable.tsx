"use client";

import { createReport } from "@/api-services/report/createReport";
import Button from "@/components/ui/button/Button";
import Table from "@/components/ui/table/Table";
import tagRevalidate from "@/lib/tagRevalidate";
import { format } from "date-fns";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

export default function OrderItemTable({
  orderItems,
  totalPages,
  limit,
}: {
  orderItems: any[];
  totalPages: number;
  limit: number;
}) {
  const searchParams = useSearchParams()
  const pathname = usePathname();
  const ORDERID = searchParams.get('query')
  const [selectedServices, setSelectedServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(false)

  const formRef = useRef<HTMLFormElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const clearPreview = () => {
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };


  // Check if ORDERID is valid (numeric and 8 digits long)
  const isOrderIdValid = ORDERID && !isNaN(Number(ORDERID)) && ORDERID.length === 8;

  // Effect to clear selected services when ORDERID becomes invalid
  useEffect(() => {
    if (!isOrderIdValid) {
      setSelectedServices([]);
      clearPreview()
    }
  }, [isOrderIdValid]);

  // Effect to clear file
  useEffect(() => {
    if (!(selectedServices.length > 0)) {
      clearPreview()
    }
  }, [selectedServices]);

  const handleCheckboxChange = (serviceId: string) => {
    // Only allow changes if ORDERID is valid
    if (!isOrderIdValid) return;

    setSelectedServices(prev => {
      if (prev.includes(serviceId)) {
        return prev.filter(id => id !== serviceId);
      } else {
        return [...prev, serviceId];
      }
    });
  };


  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const formDatas = new FormData();

      formDatas.append("ORDERID", ORDERID as string);
      // Append each selected service ID individually
      selectedServices.forEach((id: string) => {
        formDatas.append("services[]", id);
      });
      formDatas.append("report", formData.get("report") as File);

      const result = await createReport(formDatas);
      if (result && result.success === true) {
        // Reset the form
        if (formRef.current) {
          formRef.current.reset();
        }
        setSelectedServices([])
        clearPreview()
        await tagRevalidate("order-item");
      }
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: "ORDERID",
      label: "Order ID",
      customClass: "whitespace-nowrap min-w-[120px]",
      render: (row: any) => {
        const isChecked = selectedServices.includes(row?.service?._id);

        return (
          <div className='flex items-center gap-3'>
            <label className={`shrink-0 -mb-1 ${isOrderIdValid ? 'cursor-pointer' : 'cursor-not-allowed'}`}>
              <input
                title={isOrderIdValid ? (row?.order?.due > 0 ? "Cannot select service with due amount" : "Select to upload report for this service") : "Enter a valid Order ID to select services"}
                type="checkbox"
                checked={isChecked}
                onChange={() => handleCheckboxChange(row?.service?._id)}
                disabled={!isOrderIdValid || (row?.order?.due > 0)}
                className={`h-4 w-4 rounded focus:ring-blue-500 ${(isOrderIdValid || (row?.order?.due === 0))
                  ? 'text-blue-600 border-blue-300 focus:ring-2 '
                  : 'text-gray-400 bg-gray-100 border-gray-300'
                  }`}
              />
            </label>
            <span className="font-semibold text-gray-900">
              {row?.ORDERID}
            </span>
          </div>
        );
      },
    },
    {
      key: "date",
      label: "Date",
      customClass: "whitespace-nowrap min-w-[80px]",
      render: (row: any) => (
        <span className="text-sm text-gray-600">
          {format(row?.createdAt, "dd/MM/yy")}
        </span>
      ),
    },
    {
      key: "service",
      label: "Test Name",
      customClass: "min-w-[180px]",
      render: (row: any) => (
        <span className="text-blue-800 font-medium truncate block">
          {row?.service?.name}
        </span>
      ),
    },
    {
      key: "patient",
      label: "Patient Info",
      customClass: "min-w-[180px]",
      render: (row: any) => {
        const name = row?.order?.patient?.name || 'Walk-in';
        const age = row?.order?.patient?.age;
        const gender = row?.order?.patient?.gender?.charAt(0)?.toUpperCase();

        const ageString = age
          ? `${age?.year ? `${age.year}Y ` : ''}${age?.month ? `${age.month}M ` : ''}${age?.day ? `${age.day}D` : ''}`
          : '';

        return (
          <div className="flex items-baseline gap-2 overflow-hidden">
            <span className="font-medium text-gray-900 truncate max-w-40">
              {name}
            </span>
            <span className="text-xs text-gray-500 whitespace-nowrap">
              {ageString} {gender && `• ${gender}`}
            </span>
          </div>
        );
      },
    },
    {
      key: "reportMode",
      label: "Report Mode",
      render: (row: any) => {
        const reportMode = row?.order?.reportMode;

        // Define styles for each report mode
        const modeStyles = {
          'hard-copy': {
            bgColor: 'bg-orange-100',
            textColor: 'text-orange-800',
            borderColor: 'border-orange-300',
            icon: '📄', // Paper icon
            label: 'Hard Copy'
          },
          'soft-copy': {
            bgColor: 'bg-blue-100',
            textColor: 'text-blue-800',
            borderColor: 'border-blue-300',
            icon: '💾', // Floppy disk icon
            label: 'Soft Copy'
          },
          'both': {
            bgColor: 'bg-purple-100',
            textColor: 'text-purple-800',
            borderColor: 'border-purple-300',
            icon: '📋', // Clipboard icon
            label: 'Both'
          }
        };

        const style = modeStyles[reportMode as keyof typeof modeStyles] || {
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-800',
          borderColor: 'border-gray-300',
          icon: '❓',
          label: reportMode
        };

        return (
          <div className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-nowrap print:my-0.5 ${style.bgColor} ${style.textColor} ${style.borderColor} font-medium text-sm`}>
            <span className="text-sm">{style.icon}</span>
            <span>{style.label}</span>
          </div>
        );
      },
    },
    {
      key: "due",
      label: "Payment Status",
      render: (row: any) => {
        const due = row?.order?.due || 0;
        const isPaid = due === 0; // Payment is considered complete if due amount is 0

        if (isPaid) {
          return <span className="text-red-500 italic">Paid</span>;
        } else {
          return <span className="text-red-500 italic">Due Amount exists</span>;
        }
      }
    }
  ];

  return (
    <div className="px-3">
      <div className="pt-3 border-b border-b-gray-200 flex space-x-6">
        <Link
          href="/user/diagnostic-report"
          className={`relative pb-3 px-1 transition-colors duration-200 text-sm font-medium ${pathname === "/user/diagnostic-report"
            ? "text-blue-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-blue-600"
            : "text-gray-500 hover:text-gray-700"
            }`}
        >
          Pending Reports
        </Link>
        <Link
          href="/user/uploaded-diagnostic-report"
          className={`relative pb-3 px-1 transition-colors duration-200 text-sm font-medium ${pathname === "/user/uploaded-diagnostic-report"
            ? "text-blue-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-blue-600"
            : "text-gray-500 hover:text-gray-700"
            }`}
        >
          Completed Reports
        </Link>
      </div>
      <Table
        title={
          <div className="w-full flex flex-wrap items-center justify-between gap-2 lg:border-b-0 border-b border-b-blue-300 lg:pb-0 pb-2 lg:mb-0 mb-2">
            <h2 className="xl:text-xl text-lg font-bold">Pending Report</h2>

            {selectedServices.length > 0 && (
              <div className="flex items-center gap-3">
                {previewUrl && (
                  <div className="relative group">
                    <a
                      href={previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      View Report
                    </a>
                    <button
                      onClick={clearPreview}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                  </div>
                )}

                <form
                  ref={formRef}
                  onSubmit={handleSubmit}
                  className="flex items-center gap-2 border border-gray-300 rounded px-2 py-1 bg-white overflow-hidden"
                >
                  <div className="relative">
                    <input
                      ref={fileInputRef}
                      type="file"
                      name="report"
                      required
                      accept=".pdf,application/pdf"
                      onChange={handleFileChange}
                      className="block w-full text-sm text-gray-500 truncate
                        file:mr-2 file:py-1 file:px-3
                        file:rounded file:border-0
                        file:text-xs file:font-medium
                        file:bg-gray-100 file:text-gray-700
                        hover:file:bg-gray-200
                        focus:outline-none focus:ring-1 focus:ring-blue-500
                        max-w-[180px]"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    loading={loading}
                    className="h-8 px-3 text-sm"
                    disabled={!previewUrl}
                  >
                    {loading ? 'Uploading...' : 'Upload Report'}
                  </Button>
                </form>
              </div>
            )}
          </div>
        }
        caption={
          <div>
            <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <div className="hidden print:flex items-baseline justify-center gap-1">
              <h2 className="text-black text-xl font-bold">
                Pending Reports
              </h2>
            </div>
          </div>
        }
        columns={columns}
        data={orderItems}
        uniqueKey="_id"
        customTrClass={(row: any) => {
          return selectedServices.includes(row?.service?._id)
            ? 'bg-green-100 text-green-700 hover:bg-green-200 hover:text-green-700'
            : '';
        }}
        customTfClass="text-right whitespace-nowrap"
        customTdClass="py-0.5 print:py-0"
        responsive
        searchServer
        searchPlaceholder={"By order id & service name"}
        sort
        print
        tableHover
        tableHeightClass="2xl:h-[calc(100vh-210px)] h-[calc(100vh-205px)]"
        pagination
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
      />
    </div>
  );
}
