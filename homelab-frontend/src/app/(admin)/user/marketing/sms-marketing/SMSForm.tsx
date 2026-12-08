"use client";

import { createSMS } from "@/api-services/sms/createSMS";
import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import Textarea from "@/components/ui/form/Textarea";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import tagRevalidate from "@/lib/tagRevalidate";
import Link from "next/link";
import { useRef, useState } from "react";
import { ValidationModal } from "./ValidateModal";

const SMSForm = ({
  SMSDrafts,
}: {
  SMSDrafts: any[];
}) => {
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [smsInfo, setSmsInfo] = useState({
    encoding: "GSM_7BIT_EX",
    smsCount: 1,
    remaining: 160,
    limitedText: "",
  });

  const [showModal, setShowModal] = useState(false);
  const [validationData, setValidationData] = useState<{
    uniqueValidNumbers: any;
    duplicateNumbers: any;
    invalidNumbers: any;
  } | null>(null);
  const [pendingPayload, setPendingPayload] = useState<any>(null);


  // Function to detect encoding for sms
  const detectEncoding = (text: string): "GSM_7BIT_EX" | "UTF-16" => {
    const GSM_7BIT =
      "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞ\x1BÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
    const GSM_7BIT_EXTENDED = "^{}\\[~]|€";

    for (let char of text) {
      if (!GSM_7BIT.includes(char) && !GSM_7BIT_EXTENDED.includes(char)) {
        return "UTF-16"; // If any character is not in GSM 7-bit, it's UTF-16
      }
    }
    return "GSM_7BIT_EX";
  };

  // Function to calculate SMS count and limit
  const calculateSmsInfo = (text: string) => {
    const encoding = detectEncoding(text);
    let maxChars = encoding === "GSM_7BIT_EX" ? 458 : 200;
    let smsCount = 1;
    let remaining = 0;

    if (encoding === "GSM_7BIT_EX") {
      if (text.length <= 160) {
        smsCount = 1;
        remaining = Math.max(160 - text.length, 0);
      } else if (text.length <= 305) {
        smsCount = 2;
        remaining = Math.max(305 - text.length, 0);
      } else {
        smsCount = 3;
        remaining = Math.max(458 - text.length, 0);
      }
    } else { // UTF-16
      if (text.length <= 70) {
        smsCount = 1;
        remaining = Math.max(70 - text.length, 0);
      } else if (text.length <= 134) {
        smsCount = 2;
        remaining = Math.max(134 - text.length, 0);
      } else {
        smsCount = 3;
        remaining = Math.max(200 - text.length, 0);
      }
    }

    let limitedText = text.slice(0, maxChars); // Trim excess

    return { encoding, smsCount, remaining, limitedText };
  };

  // Handle input change
  const handleChange = (text: any) => {
    const smsData = calculateSmsInfo(text);
    setMessage(smsData.limitedText);
    setSmsInfo(smsData);
  };


  const formatNumbers = (input: string): string => {
    return input
      .split(/[\s,]+/) // Split by spaces, commas, or newlines
      .filter((num) => num.trim() !== "") // Remove empty values
      .join(","); // Join with commas
  };

  function validateBangladeshMobileNumbers(numbers: any[]) {
    const validPrefixes = ["013", "014", "015", "016", "017", "018", "019"];
    const validNumbers = new Set(); // Use Set to store unique valid numbers
    const invalidNumbers = new Set();
    const duplicateNumbers = new Set();
    const seenNumbers = new Set(); // Track seen numbers to find duplicates

    numbers.forEach((number) => {
      let cleanedNumber = number.replace(/\D/g, ""); // Remove non-numeric characters

      // Remove +88 if present
      if (cleanedNumber.startsWith("88")) {
        cleanedNumber = cleanedNumber.substring(2);
      }

      if (
        cleanedNumber.length === 11 &&
        validPrefixes.includes(cleanedNumber.substring(0, 3))
      ) {
        if (seenNumbers.has(cleanedNumber)) {
          duplicateNumbers.add(cleanedNumber);
        } else {
          validNumbers.add(cleanedNumber);
          seenNumbers.add(cleanedNumber);
        }
      } else {
        invalidNumbers.add(number); // Keep original for better debugging
      }
    });

    return {
      uniqueValidNumbers: [...validNumbers], // Convert Set to Array
      duplicateNumbers: [...duplicateNumbers],
      invalidNumbers: [...invalidNumbers],
    };
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const numbers = (formData.get("numbers") ?? "") as string;
      const formattedNumbers = formatNumbers(numbers);
      const validateNumbers = validateBangladeshMobileNumbers(
        formattedNumbers?.split(",")
      );

      // Store validation results
      setValidationData(validateNumbers);

      const uniqueNumbersString = validateNumbers?.uniqueValidNumbers.join(",");
      const payload = {
        numbers: uniqueNumbersString,
        message: (formData.get("message") ?? "") as string,
        note: (formData.get("note") ?? "") as string,
      };

      setPendingPayload(removeEmptyFields(payload));
      setShowModal(true); // Open modal before final submission
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSubmit = async () => {
    if (!pendingPayload) return;

    setLoading(true);
    setShowModal(false);

    try {
      const result = await createSMS(pendingPayload);
      if (result && result.success === true) {
        await tagRevalidate("setting");
        await tagRevalidate("sms");

        if (formRef.current) {
          formRef.current.reset();
        }
        setMessage("");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="max-w-5xl mx-auto 2xl:p-6 p-4">
        {/* SMS Header Section */}
        <div className="bg-blue-100 text-blue-700 p-4 rounded-lg shadow-md flex justify-between items-center 2xl:mb-5 mb-3">
          <h1 className="md:block hidden 2xl:text-xl text-base font-semibold">
            📩 নতুন SMS পাঠান
          </h1>
        </div>

        <div className="bg-white 2xl:p-6 p-4 rounded-lg shadow-md border">
          <form ref={formRef} onSubmit={handleSubmit}>
            <div className="grid 2xl:gap-4 gap-3">
              {/* Numbers Input */}
              <Textarea
                name="numbers"
                label="📱 মোবাইল নাম্বারসমূহ *"
                labelClassName="text-gray-600"
                placeholder="উদাহরণ: 01337460997, 0123456789"
                rows={4}
                required
              />

              {/* Message Input */}
              <div className="grid 2xl:gap-4 gap-3">
                <Select
                  label={
                    <div className="flex justify-between items-center">
                      <span>ড্রাফট থেকে নির্বাচন করুন (ঐচ্ছিক)</span>
                      <Link
                        href="/user/marketing/sms-marketing/draft-sms"
                        type="button"
                        className="px-2 py-1 text-xs text-white bg-blue-500 rounded hover:bg-blue-600 transition"
                      >
                        + নতুন যুক্ত করুন
                      </Link>
                    </div>
                  }
                  labelClassName="text-gray-600"
                  title="-- নির্বাচন করুন --"
                  onChange={(e: any) => handleChange(e.target.value)}
                  options={SMSDrafts?.map((item: any) => ({
                    title: item?.message,
                    value: item?.message,
                  }))}
                />

                <div className="grid grid-cols-4 gap-3">
                  <div className="w-full md:col-span-3 col-span-full">
                    <Textarea
                      name="message"
                      label="✉️ বার্তা লিখুন *"
                      labelClassName="text-gray-600"
                      rows={5}
                      value={message}
                      onChange={(e: any) => handleChange(e)}
                      required
                    />

                    {/* <SmsTextArea /> */}

                  </div>
                  <div className="md:mt-6 border p-3 rounded shadow md:col-span-1 col-span-full">
                    <p className="text-sm text-gray-700 font-bold mt-1">
                      Encoding: {smsInfo.encoding}
                    </p>
                    <p className="text-sm text-green-600 font-bold mt-1">
                      Character Count: {message.length}
                    </p>
                    <p className="text-sm text-red-500 font-bold mt-1">
                      SMS Count: {smsInfo.smsCount}
                    </p>
                    <p className="text-sm text-green-600 font-bold mt-1">
                      Remaining: {smsInfo.remaining}

                    </p>
                  </div>
                </div>
              </div>

              {/* Note Input */}
              <Input
                type="text"
                name="note"
                label="📝 ব্যক্তিগত নোট (ঐচ্ছিক)"
                labelClassName="text-gray-600"
              />

              {/* Send SMS Button */}
              <Button
                loading={loading}
                type="submit"
                variant="primary"
                size="lg"
                className="w-full text-lg font-semibold justify-center sticky bottom-0"
              >
                📤 SMS পাঠান
              </Button>
            </div>
          </form>
        </div>
      </div>
      {showModal && (
        <ValidationModal
          validationData={validationData}
          smsCount={smsInfo.smsCount}
          onClose={() => setShowModal(false)}
          onConfirm={handleConfirmSubmit}
        />
      )}
    </>
  );
};

export default SMSForm;
