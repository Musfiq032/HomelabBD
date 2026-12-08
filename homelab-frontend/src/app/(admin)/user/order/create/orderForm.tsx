"use client";

import React, { useEffect } from "react";
import { IService } from "@/types/service";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import {
  Users,
  Hourglass,
  CheckCircle2,
  CheckCheck,
  XCircle,
  Clock
} from 'lucide-react';
import ReactSelect, { SelectInstance } from "react-select";
import CreatableSelect from "react-select/creatable";
import { useRef, useState } from "react";
import { add, format } from "date-fns";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import Textarea from "@/components/ui/form/Textarea";
import {
  genderOptions,
  paymentMethodOptions,
  reportModeOptions,
  timeSlotOptions,
} from "@/lib/selectOptions";
import Button from "@/components/ui/button/Button";
import convertStringToNumber from "@/helpers/convertStringToNumber";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import calculatePercentageToAmount from "@/helpers/calculatePercentageToAmount";
import tagRevalidate from "@/lib/tagRevalidate";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { FiSearch } from "react-icons/fi";
import Image from "next/image";
import noPatientFound from "../../../../../../public/no-patient-found.png";
import { printComponent } from "@/helpers/printUtility";
import { FaClockRotateLeft } from "react-icons/fa6";
import { createOrder } from "@/api-services/order/createOrder";
import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import { getAvailableAssignedProviderClient } from "@/api-services/assigned-provider/getAvailableAssignedProviderClient";
import Modal from "@/components/ui/modal/Modal";
import { getSingleThanaByName } from "@/api-services/bd/thana/getSingleThanaByName";
import Invoice from "@/components/invoice";
import ShareButtons from "./ShareButtons";

const pageStyle = `
@page {
    size: A5 portrait;
    margin: 0;
  }`;

const reactSelectStyles = {
  control: (baseStyles: any, state: any) => ({
    ...baseStyles,
    minHeight: "auto",
    color: "#18181B",
    padding: "0px",
    border: "1px solid #000",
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
};

export default function OrderForm({
  districts,
  thanas,
  hospitals,
  services,
  packages,
  patients,
}: {
  districts: any[];
  thanas: any[];
  hospitals: any[];
  services: any[];
  packages: any[];
  patients: any[];
}) {
  const [loading, setLoading] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const patientNameRef = useRef<HTMLInputElement>(null);
  const [gender, setGender] = useState<any>();
  const serviceSelectRef = useRef<SelectInstance | null>(null);
  const thanaSelectRef = useRef<SelectInstance | null>(null);
  const districtSelectRef = useRef<SelectInstance | null>(null);
  const hospitalSelectRef = useRef<SelectInstance | null>(null);
  const [referredBy, setReferredBy] = useState({
    label: "Self",
    value: "Self",
  });
  const [sampleCollectionDate, setSampleCollectionDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [timeSlot, setTimeSlot] = useState<any>(timeSlotOptions[0]?.value || '');
  const [selectedHospital, setSelectedHospital] = useState<any>(null);
  const [selectedServices, setSelectedServices] = useState<IService[]>();
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [reportMode, setReportMode] = useState<any>('both');
  const [subtotal, setSubtotal] = useState(0);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [discountTotal, setDiscountTotal] = useState(0);
  const [collectionCharge, setCollectionCharge] = useState(300);
  const [materialCost, setMaterialCost] = useState(50);
  const [receivedAmount, setReceivedAmount] = useState(0);
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const printRef = useRef<HTMLDivElement>(null);
  const [moneyReceiptData, setMoneyReceiptData] = useState();
  const [patient, setPatient] = useState<any>();
  const [thana, setThana] = useState<any>(patient?.thana);
  const [district, setDistrict] = useState<any>(patient?.district);
  const [lastOrderID, setLastOrderID] = useState<string | undefined>(undefined);
  const [type, setType] = useState<any>("regular"); // Default type is 'regular'
  const [phone, setPhone] = useState<string>("");

  // model open to show available providers
  const [isOpen, setIsOpen] = useState(false);
  const [availableProviders, setAvailableProviders] = useState<any>(null);

  function openModal() {
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
  }

  // ############# search patient start #############
  const [showResults, setShowResults] = useState(false);
  const [searchTerm, setSearchTerm] = useState(""); // Track the search term

  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  // search patient
  const handleSearchPatientServer = useDebouncedCallback((term) => {
    setSearchTerm(term); // Update search term for highlighting
    const params = new URLSearchParams(searchParams);
    if (term.trim()) {
      params.set("patientSearch", term);
    } else {
      params.delete("patientSearch");
    }
    // window.history.pushState(null, "", `${pathname}?${params.toString()}`);
    replace(`${pathname}?${params.toString()}`);
  }, 300);

  // Helper function to highlight matched text
  const highlightMatch = (text: any) => {
    if (!searchTerm) return text;

    const regex = new RegExp(`(${searchTerm})`, "gi");
    const parts = text.split(regex);

    return parts.map((part: any, index: number) =>
      part.toLowerCase() === searchTerm.toLowerCase() ? (
        <span key={index} className="font-semibold text-blue-600">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const handleFocus = () => setShowResults(true);
  const handleBlur = () => setTimeout(() => setShowResults(false), 200); // Delay to allow click on results

  const handleSearchPatient = async (id: string) => {
    if (id.length === 8) {
      const { data } = await getSingleOrderClient(id);

      const patient = {
        ...data.patient,
        ORDERID: data.ORDERID,
      }

      setPatient(patient);
      setGender(patient?.gender);
      setThana({ label: patient?.thana, value: patient?.thana });
      setDistrict({ label: patient?.district, value: patient?.district });
      setPhone(patient?.contactNo || "");
    } else {
      setPatient(null);
      setGender("");
      setThana({ label: "Select...", value: 0 });
      setDistrict({ label: "Select...", value: 0 });
    }
  };

  const [selectedIndex, setSelectedIndex] = useState(-1);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!patients?.length) return;

    if (e.key === "ArrowDown") {
      setSelectedIndex((prevIndex) =>
        prevIndex < patients.length - 1 ? prevIndex + 1 : 0
      );
    } else if (e.key === "ArrowUp") {
      setSelectedIndex((prevIndex) =>
        prevIndex > 0 ? prevIndex - 1 : patients.length - 1
      );
    } else if (e.key === "Enter") {
      e.preventDefault(); // Prevent form submission

      let selectedPatient;

      // If only one result, select it automatically
      if (patients.length === 1) {
        selectedPatient = patients[0];
      } else if (selectedIndex >= 0) {
        selectedPatient = patients[selectedIndex];
      }

      if (selectedPatient) {
        handleSearchPatient(selectedPatient.PID);
        setSelectedIndex(-1); // Reset index
        if (searchInputRef.current) {
          searchInputRef.current.blur(); // Defocus input
        }
      }
    }
  };
  // ############# //End of search patient #############

  const handleSearchBill = async (id: string) => {
    if (id.length >= 8) {
      const { data } = await getSingleOrderClient(id);
      if (data) {
        setMoneyReceiptData(data);
        await handlePrint(printRef, pageStyle);
      }
    }
  };

  const handleChangeThana = async (value: any) => {
    if (value) {
      const { data } = await getSingleThanaByName(value?.value);
      setDistrict({
        label: data.district[0]?.name,
        value: data.district[0]?.name,
      });
      setThana(value);
    }
  };

  const handlePrint = async (
    printRef: React.RefObject<any>,
    pageStyle?: string
  ) => {
    setIsPrinting(true);
    if (printRef.current) {
      // Ensure the DOM is updated and printRef is populated
      await new Promise((resolve) => setTimeout(resolve, 0));
      // Call the printComponent function
      await printComponent(printRef.current, pageStyle);
    }
  };

  useEffect(() => {
    if (isPrinting && printRef.current) {
      handlePrint(printRef, pageStyle).finally(() => {
        // Reset isPrinting after printing
        setIsPrinting(false);
      });
    }
  }, [isPrinting]);

  const handleReactSelectChange = (e: any) => {
    setType("regular"); // Reset type to 'regular' when services are selected
    setSelectedPackage(null); // Reset selected package when services are selected

    const selectedServices = e.map(({ value }: { value: any }) => {
      // ######## price set start ########
      //  if hospital  is selected and the service have the price variant than set the specific price or set the default price
      const price =
        selectedHospital && value?.priceVariant?.length > 0
          ? (() => {
            const filterHospital = hospitals.find(
              (item: any) => item?._id === selectedHospital?._id
            );

            const filterPriceVariant = value.priceVariant.find(
              (item: any) => item?.code === filterHospital?.code
            );
            return filterPriceVariant?.price ?? value.price;
          })()
          : value.price;
      // ######## end of price set ########

      const billItems: any = {
        service: value._id as string,
        serviceName: value.name as string,
        quantity: 1,
        // price: value.price,
        price: price,
        servicePeriod: value.servicePeriod,
        priceVariant: value.priceVariant,
      };

      return billItems;
    });
    setSelectedServices(selectedServices);


    // set subtotal amount

    const subtotal: number = selectedServices.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0
    );

    setSubtotal(subtotal);


    // set 0 to discount amount and discount percent
    {
      const discountAmountInput = document.getElementById(
        "discountAmount"
      ) as HTMLInputElement;
      discountAmountInput.value = "0";

      // set discount percent 
      if (!selectedHospital) {
        setDiscountPercent(0)
        const discountPercentInput = document.getElementById(
          "discountPercent"
        ) as HTMLInputElement;
        if (discountPercentInput) discountPercentInput.value = "0";
        setDiscountTotal(0);
      } else {
        const discount = selectedHospital?.discount || 0;
        setDiscountTotal(discount);
        const discountAmount = calculatePercentageToAmount(discount, subtotal);
        setDiscountTotal(discountAmount);
      }
    }
  };

  const handleChangeDiscountAmount = (e: any) => {
    const discountPercentInput = document.getElementById(
      "discountPercent"
    ) as HTMLInputElement;
    if (discountPercentInput) discountPercentInput.value = "0";
    setDiscountPercent(0)
    setDiscountTotal(e.target.value);
  };

  const handleChangeDiscountPercent = (e: any) => {
    const discountAmountInput = document.getElementById(
      "discountAmount"
    ) as HTMLInputElement;
    discountAmountInput.value = "0";

    const percent = e?.target?.value

    const amount = calculatePercentageToAmount(percent, subtotal);
    setDiscountTotal(amount);
  };

  const handleChangeHospital = (e: any) => {
    setSelectedHospital(e ? e.value : null);


    // set the service price
    if (selectedServices && selectedServices.length > 0) {
      const filteredServices = filteredServiceBySelectedService(
        serviceOptions,
        selectedServices
      );

      const updatedSelectedServices = filteredServices?.map(
        ({ value }: { value: any }) => {
          // ######## price set start. ########
          //  if hospital is selected and the service have the price variant than set the specific price
          const price =
            e && e.value?._id && value?.priceVariant?.length > 0
              ? (() => {
                const filterHospital = hospitals.find(
                  (item: any) => item?._id === e.value?._id
                );
                const filterPriceVariant = value.priceVariant.find(
                  (item: any) => item?.code === filterHospital?.code
                );
                return filterPriceVariant?.price ?? value.price;
              })()
              : value.price;
          // ######## end of price set ########

          const billItems: any = {
            service: value._id as string,
            serviceName: value.name as string,
            quantity: 1,
            // price: value.price,
            price: price,
            priceVariant: value.priceVariant,
            servicePeriod: value.servicePeriod,
          };

          return billItems;
        }
      );
      setSelectedServices(updatedSelectedServices);


      // set subtotal amount

      const subtotal: number = updatedSelectedServices.reduce(
        (sum: number, item: any) => sum + item.price * item.quantity,
        0
      );

      setSubtotal(subtotal);


      // set 0 to discount amount and discount percent
      {
        const discountAmountInput = document.getElementById(
          "discountAmount"
        ) as HTMLInputElement;

        if (discountAmountInput) discountAmountInput.value = "0";
        setDiscountPercent(0)
        setDiscountTotal(0);
      }
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const age = {
        year: (formData.get("year") ?? "") as string,
        month: (formData.get("month") ?? "") as string,
        day: (formData.get("day") ?? "") as string,
      };

      const discountAmount = (formData.get("discountAmount") ?? "") as string;
      const discountPercent = (formData.get("discountPercent") ?? "") as string;
      const receivedAmount = (formData.get("receivedAmount") ?? "") as string;
      const collectionCharge = (formData.get("collectionCharge") ?? "") as string;
      const materialCost = (formData.get("materialCost") ?? "") as string;

      const nonEmptyAge = removeEmptyFields(age);

      const yearAsNumber: number = convertStringToNumber(nonEmptyAge.year);
      const monthAsNumber: number = convertStringToNumber(nonEmptyAge.month);
      const dayAsNumber: number = convertStringToNumber(nonEmptyAge.day);
      const discountAmountAsNumber: number = convertStringToNumber(discountAmount);
      const discountPercentAsNumber: number = convertStringToNumber(discountPercent);
      const receivedAmountAsNumber: number = convertStringToNumber(receivedAmount);
      const collectionChargeAsNumber: number = convertStringToNumber(collectionCharge);
      const materialCostAsNumber: number = convertStringToNumber(materialCost);

      const patientData = {
        PID: patient?.PID,
        name: (formData.get("name") ?? "") as string,
        age: {
          year: yearAsNumber,
          month: monthAsNumber,
          day: dayAsNumber,
        },
        gender: (formData.get("gender") ?? "") as string,
        contactNo: (formData.get("contactNo") ?? "") as string,
        thana: (formData.get("thana") ?? "") as string,
        district: (formData.get("district") ?? "") as string,
        address: (formData.get("address") ?? "") as string,
        email: (formData.get("email") ?? "") as string,
      };

      const nonEmptyPatient = removeEmptyFields(patientData);
      nonEmptyPatient.age = {
        year: yearAsNumber,
        month: monthAsNumber,
        day: dayAsNumber,
      } as never;

      const payment = {
        paymentMethod: (formData.get("paymentMethod") ?? "") as string,
      };

      const nonEmptyPayment = removeEmptyFields(payment);

      const payload: any = {
        source: 'on-call',
        patient: nonEmptyPatient,
        orderItems: selectedServices?.map((item: any) => item?.service),
        discountAmount: discountAmountAsNumber,
        discountPercent: discountPercentAsNumber,
        receivedAmount:
          isNaN(receivedAmountAsNumber) ||
            subtotal - discountTotal + collectionChargeAsNumber + materialCostAsNumber > receivedAmountAsNumber
            ? receivedAmountAsNumber
            : subtotal - discountTotal + collectionChargeAsNumber + materialCostAsNumber,
        referredBy: (formData.get("referredBy") ?? "") as string,
        sampleCollectionDate: (formData.get("sampleCollectionDate") ?? "") as string,
        timeSlot: (formData.get("timeSlot") ?? "") as string,
        hospital: selectedHospital?._id || '',
        payment: nonEmptyPayment,

        // new updated values
        collectionCharge: collectionChargeAsNumber,
        materialCost: materialCostAsNumber,
        type: type, // Default type is 'regular'
        reportMode: (formData.get("reportMode") ?? "") as string,
        note: (formData.get("note") ?? "") as string,
      };

      const nonEmptyPayload = removeEmptyFields(payload);


      nonEmptyPayload.patient = nonEmptyPatient as never;
      nonEmptyPayload.orderItems = selectedServices?.map((item: any) => item?.service) as never;
      nonEmptyPayload.payment = nonEmptyPayment as never;


      if (nonEmptyPayload.type === 'package' && selectedPackage) {
        nonEmptyPayload.orderItems = selectedPackage?.services?.map((item: any) => item?._id) as never;
        nonEmptyPayload.hospital = selectedPackage?.hospital?._id;
        nonEmptyPayload.package = selectedPackage?._id
      }

      const result = await createOrder(nonEmptyPayload);
      if (result && result.success === true) {
        setMoneyReceiptData(result.data);
        setLastOrderID(result?.data?.ORDERID);
        tagRevalidate("order");

        // Call the handlePrint function
        await handlePrint(printRef, pageStyle);

        resetForm();
        setLoading(false);
      } else {
        setLoading(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setLoading(false);

    if (formRef.current) {
      formRef.current.reset();
    }
    if (hospitalSelectRef.current) {
      hospitalSelectRef.current.clearValue();
    }
    if (serviceSelectRef.current) {
      serviceSelectRef.current.clearValue();
    }
    if (thanaSelectRef.current) {
      thanaSelectRef.current.clearValue();
    }
    if (districtSelectRef.current) {
      districtSelectRef.current.clearValue();
    }

    setSampleCollectionDate(format(new Date(), 'yyyy-MM-dd'));
    setSelectedServices(undefined);
    setSubtotal(0);
    setDiscountTotal(0);
    setDiscountPercent(0)
    setReceivedAmount(0);
    setCollectionCharge(300);
    setMaterialCost(50);
    setPatient(null);
    setGender("");
    setThana(null);
    setDistrict(null);
    setSelectedHospital(null);
    setSelectedPackage(null);
    setType("regular"); // Reset type to 'regular'
    setReportMode('both');
    setReferredBy({
      label: "Self",
      value: "Self",
    });
    setPhone("");

    // reset the search
    const params = new URLSearchParams(searchParams);
    params.delete("patientSearch");
    replace(`${pathname}?${params.toString()}`);

    patientNameRef.current!.focus();
  };

  const hospitalOptions = hospitals.map((item) => {
    return { label: item?.name, value: item };
  });

  const districtOptions = districts.map((item) => {
    return { label: item?.name, value: item?.name };
  });

  const thanaOptions = thanas.map((item) => {
    return { label: item?.name, value: item?.name };
  });

  const serviceOptions = services.map((item) => {
    return { label: item?.name, value: item };
  });

  const packageOptions = packages.map((item) => {
    return { title: item?.name, value: item?._id };
  });

  // Change package
  const handleChangePackage = (value: any) => {
    if (serviceSelectRef.current) {
      serviceSelectRef.current.clearValue();
    }
    setSelectedHospital(null); // Reset selected hospital when a package is selected
    setSelectedServices([]); // Reset selected services when a package is selected


    setType("package"); // Set type to 'package' when a package is selected

    const selectedPackage = packages.find((item) => item._id === value)

    setSelectedPackage(selectedPackage);
    setSubtotal(selectedPackage?.subtotal || 0);
    setDiscountTotal(selectedPackage?.discountAmount || 0);

  }

  // Filter selected services form service options
  const filteredServiceBySelectedService = (
    largeArray: any[],
    smallArray: any
  ) => {
    if (!largeArray.length || !smallArray.length) return []; // Handle empty cases

    const smallSet = new Set(smallArray.map((item: any) => item?.service)); // Create a Set for quick lookups
    return largeArray.filter((item) => smallSet.has(item?.value?._id)); // Filter efficiently
  };

  const matchedCount = selectedServices ? selectedServices.filter(service =>
    service.priceVariant.some((variant: any) => variant?.code === selectedHospital?.code)
  ).length : 0;

  const unMatchedCount = selectedServices ? selectedServices.length - matchedCount : 0;

  // Get all assigned providers and set in the state
  const getAvailableProviders = async () => {
    const result = await getAvailableAssignedProviderClient({ scheduledDate: sampleCollectionDate })
    setAvailableProviders(result?.data);
  }

  // Get available time slots based on current time and selected date
  const getAvailableTimeSlots = () => {
    const today = new Date();
    const selectedDate = sampleCollectionDate ? new Date(sampleCollectionDate) : today;

    // If selected date is not today, return all options
    if (selectedDate.toDateString() !== today.toDateString()) {
      return timeSlotOptions;
    }

    const currentHour = today.getHours();

    // Parse time slot strings to get start hours
    return timeSlotOptions.filter(slot => {
      // Extract the start time from the value (e.g., "8am" from "8am-10am")
      const startTime = slot.value.split('-')[0];

      // Convert to 24-hour format
      let hour = parseInt(startTime.replace(/\D/g, ''));
      const isPM = startTime.toLowerCase().includes('pm');

      if (isPM && hour !== 12) {
        hour += 12;
      } else if (!isPM && hour === 12) {
        hour = 0; // midnight
      }

      // Only show slots that start at least 2 hours from now
      return hour >= currentHour + 2;
    });
  };

  // set default time slot
  useEffect(() => {
    const availableTimeSlots = getAvailableTimeSlots();
    setTimeSlot(availableTimeSlots[0]?.value || '');
  }, [])

  {/* set the phone number. if the number have counry code then use full number. if the number dont have country code then add country code for bangladesh before the number. after validate the number. if valided success then use the number use without phone  */ }
  // Validate and format phone number
  function formatPhoneNumber(input?: string): string | undefined {
    if (!input) return undefined;

    let phone = input.trim();

    // Remove any non-digit characters
    phone = phone.replace(/\D/g, "");

    // Check if number starts with country code 880
    if (phone.startsWith("880") && phone.length === 13) {
      return phone; // already valid with Bangladesh code
    }

    // If number starts with 0 and 11 digits (typical BD local number)
    if (phone.startsWith("0") && phone.length === 11) {
      return "880" + phone.slice(1);
    }

    // If number is already 10 digits (without leading 0)
    if (phone.length === 10) {
      return "880" + phone;
    }

    // Invalid number
    return undefined;
  }

  // share data to whatsapp and messenger
  const shareData = `🧪 টেস্ট সমূহ:
  ${selectedServices && selectedServices.length > 0
      ? selectedServices.map((item) => `✅${item?.serviceName} - ${item?.price} টাকা`).join('\n')
      : selectedPackage ? selectedPackage?.services.map((item: any) => `✅ ${item?.name} - ${item?.price} টাকা`).join('\n')
        : "No services selected"
    }

🏥 হাসপাতাল: **${type === 'regular' ? selectedHospital?.name : selectedPackage?.hospital?.name}**

🧾 খরচ:
➤ Collection Charge + Material Cost = **${Number(collectionCharge) + Number(materialCost)} টাকা**
➤ ডিসকাউন্ট  = **${discountTotal} টাকা**
➤ মোট = **${(Number(collectionCharge) + Number(materialCost) + subtotal) - discountTotal} টাকা**

📝 অর্ডার নিশ্চিত করার জন্য:
➤ রোগীর নাম
➤ বয়স
➤ মোবাইল নাম্বার এবং
➤ পূর্ণ ঠিকানা দিন 

🙏 ধন্যবাদ`

  return (
    <div>
      <form ref={formRef} onSubmit={handleSubmit} className="grid grid-cols-12">
        <div className="xl:col-span-7 col-span-full 2xl:px-4 px-3 2xl:pb-4 pb-3 pt-3 border-r ">
          <div className="space-y-3 relative">

            <div className="grid gap-3">
              <div className="relative">
                <div className="flex justify-between items-center mb-0.5 gap-2">
                  <div className="flex items-center gap-2">
                    <label className="pb-0.5 font-medium text-nowrap">
                      <span className="md:inline hidden">Share info: </span>
                    </label>

                    <ShareButtons data={shareData} phone={formatPhoneNumber(phone)} />
                  </div>
                  <div className="flex items-center border border-gray-200 rounded-full">
                    <input
                      onChange={async (e: any) =>
                        await handleSearchBill(e.target.value)
                      }
                      defaultValue={lastOrderID}
                      onFocus={(e: any) => e.target.select()}
                      type="text"
                      placeholder="Search..."
                      className="text-base block w-full text-textPrimary placeholder:text-textSecondary py-0.5 px-2 rounded-tl-full rounded-bl-full"
                    />
                    <span className=" text-primary bg-primary/10 px-2 py-1 rounded-tr-full rounded-br-full" onClick={async () => await handleSearchBill(lastOrderID || "")}>
                      <MagnifyingGlassIcon className="w-5 h-5" />
                    </span>
                  </div>
                </div>

                <div className="relative md:mt-1 mt-2">

                  <input
                    ref={searchInputRef}
                    type="search"
                    onChange={(e) => {
                      handleSearchPatientServer(e.target.value);
                    }}
                    defaultValue={searchParams.get("patientSearch")?.toString()}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    onKeyDown={(e) => handleKeyDown(e)}
                    placeholder="Search by patient name, id & contact no..."
                    className={`bg-primary/10 text-primary placeholder:text-primary w-full px-4 py-1 ps-8 text-base border border-gray-300 outline-none transition-shadow focus:shadow-none focus:border-transparent focus:outline-none  focus:ring-1 focus:ring-gray-300
          ${showResults ? "rounded-t-lg border-b-0 shadow-lg" : "rounded-full"
                      }`}
                  />
                  <FiSearch className="w-4 h-4 absolute left-2 top-2 text-gray-500" />
                </div>
                {showResults && (
                  <div className="absolute z-50 w-full bg-white border border-gray-300 rounded-b-lg shadow-lg">
                    {patients?.map((result, index) => (
                      <button
                        type="button"
                        key={index}
                        className={`block text-nowrap w-full px-4 py-0.5 text-gray-900 cursor-pointer hover:bg-gray-100 ${index === selectedIndex ? "bg-gray-200" : ""
                          }`}
                        onClick={() => handleSearchPatient(result?.ORDERID)}
                      >
                        <p className="flex gap-1 text-sm">
                          <span className="text-nowrap flex items-center gap-1">
                            <FaClockRotateLeft className="w-[10px] h-[10px] shrink-0 me-1 text-gray-400" />
                            {highlightMatch(result?.name)} (
                            {highlightMatch(result?.ORDERID)}),{" "}
                          </span>
                          {result?.age && (
                            <span className="whitespace-nowrap">
                              {result?.age?.year > 0 &&
                                ` ${result?.age?.year}Y `}
                              {result?.age?.month > 0 &&
                                `${result?.age?.month}M `}
                              {result?.age?.day > 0 && `${result?.age?.day}D`},
                            </span>
                          )}
                          <span className="capitalize">
                            {result?.gender?.charAt(0)}{" "}
                          </span>

                          {result?.contactNo && (
                            <span className="capitalize">
                              , 📞: {highlightMatch(result?.contactNo)}{" "}
                            </span>
                          )}
                        </p>
                      </button>
                    ))}
                    {!patients?.length && (
                      <div className="text-center p-5">
                        <Image
                          className="mx-auto text-center"
                          src={noPatientFound}
                          alt="No patient found"
                        />
                        <p className="pt-2 text-lg text-gray-500 font-medium">
                          No patient found!
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            {/* patient info */}
            <div className="grid gap-2 bg-gray-200 p-3 rounded-lg">
              {/* Row 1: Patient Name, Age, Gender */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label>
                    <span className="font-semibold block">Patient Name*</span>
                    <input
                      ref={patientNameRef}
                      name="name"
                      className="text-base block w-full border border-gray-700 bg-white rounded text-textPrimary placeholder:text-textSecondary py-1 px-2"
                      placeholder="Patient name"
                      defaultValue={patient?.name}
                      autoFocus={true}
                      required
                      autoComplete="off"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="grid grid-cols-3 col-span-2 2xl:gap-2 gap-1.5">
                    <Input
                      name="year"
                      type="number"
                      placeholder="Year"
                      label="Age*"
                      labelClassName="mb-0"
                      defaultValue={patient?.age?.year}
                      className="border-gray-700 bg-white"
                      required
                    />
                    <Input
                      name="month"
                      type="number"
                      placeholder="Mon"
                      label="."
                      labelClassName="opacity-0 mb-0"
                      className="border-gray-700 bg-white"
                      defaultValue={patient?.age?.month}
                    />
                    <Input
                      name="day"
                      type="number"
                      placeholder="Day"
                      label="."
                      labelClassName="opacity-0 mb-0"
                      className="border-gray-700 bg-white"
                      defaultValue={patient?.age?.day}
                    />
                  </div>
                  <Select
                    options={genderOptions}
                    name="gender"
                    label="Gender*"
                    labelClassName="mb-0"
                    className="pl-1 border-gray-700 bg-white h-[30px] py-0 text-sm"
                    value={gender}
                    onChange={(e: any) => setGender(e.target.value)}
                    title="--Select--"
                    required
                  />
                </div>
              </div>

              {/* Row 2: Contact Number and email address */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input
                  name="contactNo"
                  label="Contact Number*"
                  labelClassName="mb-0"
                  placeholder="+880"
                  className="border-gray-700 bg-white"
                  onChange={(e: any) => setPhone(e.target.value)}
                  defaultValue={patient?.contactNo}
                />
                <Input
                  name="email"
                  label="Email Address"
                  labelClassName="mb-0"
                  placeholder="Email"
                  className="border-gray-700 bg-white"
                  defaultValue={patient?.email}
                />

              </div>

              {/* Row 4: District, thana, referred by*/}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label>
                  <span className="font-semibold block">Thana/Area</span>
                  <CreatableSelect
                    ref={thanaSelectRef}
                    name="thana"
                    options={thanaOptions}
                    onChange={(value: any) => handleChangeThana(value)}
                    value={thana}
                    styles={reactSelectStyles}
                  />
                </label>
                <label>
                  <span className="font-semibold block">District</span>
                  <ReactSelect
                    ref={districtSelectRef}
                    isClearable={true}
                    name="district"
                    options={districtOptions}
                    onChange={(value: any) => setDistrict(value)}
                    value={district}
                    styles={reactSelectStyles}
                  />
                </label>
                <Input type="text" label="Referred By" labelClassName="mb-[1px]" name="referredBy" className="border-gray-700 bg-white" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Textarea
                  label="Address*"
                  labelClassName="mb-0"
                  name="address"
                  placeholder="eg. House No/Road No."
                  defaultValue={patient?.address}
                  className="border-gray-700 bg-white"
                  required
                  rows={2}
                />
                <Textarea
                  label="Note"
                  labelClassName="mb-0"
                  name="note"
                  className="border-gray-700 bg-white"
                  rows={2}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-0.5">
                <h2 className="text-textPrimary font-bold text-xl">
                  <span className="md:inline hidden">Select</span> Services
                </h2>

                <Select
                  options={packageOptions}
                  name="package"
                  label="Package:"
                  className="border-gray-700 bg-white"
                  title="-- Select Package --"
                  inline
                  value={selectedPackage?._id || ""}
                  onChange={(e: any) => handleChangePackage(e?.target?.value)}
                />

              </div>

              <ReactSelect
                ref={serviceSelectRef}
                isMulti
                name="orderItems"
                options={serviceOptions}
                onChange={handleReactSelectChange}
                styles={reactSelectStyles}
                className="2xl:text-base"
              />
              <div className="w-full overflow-auto 2xl:max-h-64 md:max-h-44 2xl:pb-0 xl:pb-14">
                {
                  type === "regular" ?
                    <table className="w-full mt-3">
                      <thead>
                        <tr>
                          <th className="2xl:py-1 md:py-0 py-1 px-2 text-textPrimary border-b border-gray-200 bg-zinc-200 text-left font-semibold">
                            Sl
                          </th>
                          <th className="2xl:py-1 md:py-0 py-1 px-2 text-textPrimary border-b border-gray-200 bg-zinc-200 text-left font-semibold">
                            Service Name
                          </th>
                          <th className="2xl:py-1 md:py-0 py-1 px-2 text-textPrimary border-b border-gray-200 bg-zinc-200 text-left font-semibold">
                            Report Date
                          </th>
                          <th className="2xl:py-1 md:py-0 py-1 px-2 text-textPrimary border-b border-gray-200 bg-zinc-200 text-left font-semibold">
                            Price
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedServices?.map((service, index) => (
                          <tr key={index} className={!service?.priceVariant?.length || !service?.priceVariant?.map((item: any) => item?.code).includes(selectedHospital?.code) ? "bg-red-500/20 text-red-500" : ""}>
                            <td className="2xl:py-1 md:py-0 py-1 px-2 border-b border-gray-200">
                              {index + 1}
                            </td>
                            <td className="2xl:py-1 md:py-0 py-1 px-2 border-b border-gray-200">
                              {service.serviceName}
                            </td>
                            <td className="2xl:py-1 md:py-0 py-1 px-2 border-b border-gray-200">
                              {" "}
                              {format(
                                add(new Date(), { days: service?.servicePeriod }),
                                "dd/MM/yyyy"
                              )}
                            </td>
                            <td className="2xl:py-1 md:py-0 py-1 px-2 border-b border-gray-200">
                              {service.price}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    :

                    <table className="w-full mt-3">
                      <thead>
                        <tr>
                          <th className="2xl:py-1 md:py-0 py-1 px-2 text-textPrimary border-b border-gray-200 bg-zinc-200 text-left font-semibold">
                            Sl
                          </th>
                          <th className="2xl:py-1 md:py-0 py-1 px-2 text-textPrimary border-b border-gray-200 bg-zinc-200 text-left font-semibold">
                            Service Name
                          </th>
                          <th className="2xl:py-1 md:py-0 py-1 px-2 text-textPrimary border-b border-gray-200 bg-zinc-200 text-left font-semibold">
                            Price
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedPackage?.services?.map((service: any, index: any) => (
                          <tr key={index} >
                            <td className="2xl:py-1 md:py-0 py-1 px-2 border-b border-gray-200">
                              {index + 1}
                            </td>
                            <td className="2xl:py-1 md:py-0 py-1 px-2 border-b border-gray-200">
                              {service.name}
                            </td>
                            <td className="2xl:py-1 md:py-0 py-1 px-2 border-b border-gray-200">
                              {service.price}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                }

              </div>
            </div>
          </div>
        </div>
        <div className="xl:col-span-5 col-span-full 2xl:p-4 p-3  h-full">
          <div className="flex flex-col justify-between h-full 2xl:min-h-[calc(100vh-120px)] xl:min-h-[calc(100vh-75px)]">

            <div className="grid grid-cols-2 gap-3 xl:sticky 2xl:top-[85px] top-[69px] z-50">

              <label>
                <span className="font-semibold block pb-0.5 truncate">
                  Select Hospital {type === "regular" && unMatchedCount > 0 ? <span className="text-red-500 font-normal">({unMatchedCount} item not available)</span> : ''}
                </span>
                {
                  type === "package" && selectedPackage ? <div className="py-1 px-2 rounded border text-base truncate">{selectedPackage?.hospital?.name}</div>
                    :
                    <ReactSelect
                      isClearable={true}
                      ref={hospitalSelectRef}
                      name="hospital"
                      options={hospitalOptions}
                      onChange={(e: any) => handleChangeHospital(e)}
                      styles={reactSelectStyles}
                      isDisabled={type === "package"} // Disable hospital selection when package is selected
                    />
                }

              </label>
              <Select options={reportModeOptions} label="Report Mode" name="reportMode" className="border-gray-700" value={reportMode} onChange={(e: any) => {
                const selectedValue = e?.target?.value;
                setReportMode(selectedValue);
                if (selectedValue === "soft-copy") {
                  setCollectionCharge(200);
                } else {
                  setCollectionCharge(300);
                }
              }} />
              <div className="col-span-full flex md:flex-row flex-col items-end gap-3">
                <Input label="Sample collection date" inlineClassName="w-full" type="date" className="border-gray-700" name="sampleCollectionDate" value={sampleCollectionDate}
                  onChange={(e: any) => setSampleCollectionDate(e.target.value)} />
                <Select
                  options={
                    getAvailableTimeSlots()?.length > 0 ? getAvailableTimeSlots() : [{ title: "No available slot today - please select another date", value: "" }]
                  }
                  value={timeSlot}
                  onChange={(e: any) => setTimeSlot(e.target.value)}
                  inlineClassName="w-full"
                  label="Time Slot"
                  name="timeSlot"
                  className="border-gray-700"
                  required />
                <Button
                  className="text-nowrap py-1.5"
                  variant="primary-light"
                  type="button"
                  onClick={async () => { await getAvailableProviders(); openModal() }}>
                  Show available slot
                </Button>
              </div>
            </div>
            <div className="mt-7 xl:sticky bottom-5 bg-white border rounded 2xl:p-4 p-3">
              <div className="grid  gap-1  text-right items-center">

                <p className="text-textSecondary">Subtotal:</p>
                <p>{subtotal} TK</p>
                <p className="text-textSecondary">Payment Method:</p>
                <Select
                  options={paymentMethodOptions}
                  inlineClassName="md:w-2/3 w-full ml-auto"
                  name="paymentMethod"
                  className="text-sm"
                  defaultValue="cash"
                />
                <p className="text-textSecondary">Discount (Amount) :</p>
                <div className="relative ml-auto md:w-2/3 w-full">
                  <Input
                    id="discountAmount"
                    name="discountAmount"
                    type="number"
                    className="pr-7 text-sm"
                    defaultValue={0}
                    onChange={handleChangeDiscountAmount}
                    onFocus={(e: any) => e.target.select()}
                    disabled={type === "package" ? true : false}
                  />
                  <span className="absolute top-1/2 right-2 -translate-y-1/2">
                    TK
                  </span>
                </div>
                <p className="text-textSecondary">Discount (Percent) :</p>
                <div className="relative  ml-auto md:w-2/3 w-full">
                  {
                    type === "package" ? (
                      <div className="text-textSecondary text-sm py-1 pr-6 px-2 border border-gray-200  rounded text-left">{selectedPackage?.discountPercentage}</div>
                    ) : (
                      <Input
                        id="discountPercent"
                        name="discountPercent"
                        type="number"
                        className="pr-6 text-sm"
                        value={discountPercent}
                        onChange={(e: any) => { setDiscountPercent(Number(e.target.value)); handleChangeDiscountPercent(e) }}
                        onFocus={(e: any) => e.target.select()}
                        disabled={type === "package" ? true : false}
                      />
                    )
                  }


                  <span className="absolute top-1/2 right-2 -translate-y-1/2">
                    %
                  </span>
                </div>
                <p className="text-textSecondary">Discount Total:</p>
                <p>{discountTotal} TK</p>

                <p className="text-textSecondary">Collection Charge :</p>
                <div className="relative  ml-auto md:w-2/3 w-full">
                  <Input
                    id="collectionCharge"
                    name="collectionCharge"
                    type="number"
                    className="pr-6 text-sm"
                    value={collectionCharge}
                    onChange={(e: any) => setCollectionCharge(e.target.value)}
                    onFocus={(e: any) => e.target.select()}
                  />
                  <span className="absolute top-1/2 right-2 -translate-y-1/2">
                    TK
                  </span>
                </div>
                <p className="text-textSecondary">Material Cost :</p>
                <div className="relative  ml-auto md:w-2/3 w-full">
                  <Input
                    id="materialCost"
                    name="materialCost"
                    type="number"
                    className="pr-6 text-sm"
                    value={materialCost}
                    onChange={(e: any) => setMaterialCost(e.target.value)}
                    onFocus={(e: any) => e.target.select()}
                  />
                  <span className="absolute top-1/2 right-2 -translate-y-1/2">
                    TK
                  </span>
                </div>

                <p className="text-textPrimary font-bold">
                  Net Payable Amount :
                </p>
                <p className="text-textPrimary font-bold">
                  {subtotal - discountTotal + Number(collectionCharge) + Number(materialCost)} TK
                </p>

                <div className="border-b col-span-2"></div>

                <p className="text-green-700 font-bold">Received Amount :</p>
                <div className="relative ml-auto md:w-2/3 w-full">
                  <Input
                    name="receivedAmount"
                    type="number"
                    step="0.001"
                    onChange={(e: any) => setReceivedAmount(e.target.value)}
                    onFocus={(e: any) => e.target.select()}
                    className="pr-6 border-blue-300"
                    required
                  />
                  <span className="absolute top-1/2 right-2 -translate-y-1/2">
                    TK
                  </span>
                </div>

                <div className="col-span-2 grid grid-cols-2 items-center justify-between w-full text-end border-t">
                  <div className="flex items-center w-full justify-end gap-5">
                    <p className="text-red-500 font-bold">Change <span className="md:inline hidden">Amount</span> :</p>
                    <p className="text-red-500 font-bold">
                      {receivedAmount - (subtotal - discountTotal + Number(collectionCharge) + Number(materialCost)) > 0
                        ? receivedAmount - (subtotal - discountTotal + Number(collectionCharge) + Number(materialCost))
                        : 0}{" "}
                      TK
                    </p>
                  </div>
                  <div className="flex items-center w-full justify-end gap-4">
                    <p className="text-orange-500 font-bold">Due <span className="md:inline hidden">Amount</span> :</p>
                    <p className="text-orange-500 font-bold">
                      {subtotal - discountTotal + Number(collectionCharge) + Number(materialCost) - receivedAmount > 0
                        ? subtotal - discountTotal + Number(collectionCharge) + Number(materialCost) - receivedAmount
                        : 0}{" "}
                      TK
                    </p>
                  </div>
                </div>
              </div>
              <div className="grid items-center grid-cols-3 gap-3 pt-2 sticky bottom-0 bg-white">
                <Button
                  type="reset"
                  onClick={resetForm}
                  className="text-lg font-bold block w-full 2xl:py-2 py-1 col-span-1"
                >
                  Reset
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  className="col-span-2 justify-center w-full text-lg font-bold 2xl:py-2 py-1 disabled:opacity-60"
                  loading={loading}
                  disabled={type === "regular" ? loading || !selectedServices?.length || !selectedHospital || unMatchedCount > 0 : loading || !selectedPackage || !selectedPackage?.hospital}
                >
                  Save & Print
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
      {isOpen && (
        <Modal
          onCloseModal={closeModal}
          openModal={isOpen}
          className="max-w-4xl"
          title={`Available providers on ${sampleCollectionDate}`}
          titleClassName="text-[#065a78]"
        >
          <div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableProviders.map((slot: any) => (
                <div
                  key={slot.timeSlot}
                  className="bg-white border border-gray-200 shadow-sm rounded-lg p-3 space-y-2"
                >
                  {/* Time Slot Header */}
                  <div className="flex items-center justify-between">
                    <div className="text-base font-bold text-blue-600 flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {slot.timeSlot}
                    </div>
                  </div>


                  {/* Provider Cards */}
                  {slot.providers.map((provider: any) => (
                    <div
                      key={provider?.user._id}
                      className="rounded-md bg-gray-50 hover:bg-blue-100 transition p-2 text-sm"
                    >
                      <div className="flex justify-between font-medium text-gray-800 mb-1">
                        <span className="truncate">{provider?.user.name}</span>
                        <span className="text-gray-400">{provider?.user.phone}</span>
                      </div>

                      <div className="text-start border-t border-b border-gray-300 text-gray-500 text-[13px] py-1 mb-1 flex flex-wrap leading-tight">
                        <span className="text-blue-500 font-semibold pe-2">Zone:</span>{' '}
                        {provider?.user?.area?.length
                          ? provider.user.area.map((item: any, index: number) => (
                            <span key={index} className={`pe-1 block ${item === thana?.value ? 'text-green-600 animate-shake text-sm' : ''} `}>
                              {item}
                              {index < provider.user.area.length - 1 && ','}
                            </span>
                          ))
                          : 'N/A'}
                      </div>

                      {/* Status Grid */}
                      <div className="grid grid-cols-2 gap-1 text-[13px] leading-tight">
                        <div className="flex items-center gap-1 text-gray-600">
                          <Users className="w-3 h-3 text-blue-600" />
                          Assigned: {provider?.totalAssigned}
                        </div>
                        <div className="flex items-center gap-1 text-gray-600">
                          <Hourglass className="w-3 h-3 text-yellow-600" />
                          Pending: {provider?.pending}
                        </div>
                        <div className="flex items-center gap-1 text-gray-600">
                          <CheckCircle2 className="w-3 h-3 text-green-600" />
                          Confirmed: {provider?.confirmed}
                        </div>
                        <div className="flex items-center gap-1 text-gray-600">
                          <CheckCheck className="w-3 h-3 text-emerald-600" />
                          Completed: {provider?.completed}
                        </div>
                        <div className="flex items-center gap-1 text-gray-500 col-span-2">
                          <XCircle className="w-3 h-3 text-red-600" />
                          Canceled: {provider?.canceled}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {isPrinting && (
        <div style={{ display: "block" }}>
          <div ref={printRef}>
            <div className="max-w-[140mm] mx-auto">
              <div >
                <Invoice
                  data={moneyReceiptData}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
