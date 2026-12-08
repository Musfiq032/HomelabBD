import { JSX } from "react";
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimesCircle,
  FaCalculator,
  FaSms,
} from "react-icons/fa";

export const ValidationModal = ({
  validationData,
  onClose,
  onConfirm,
  smsCount = 1
}: {
  validationData: any;
  onClose: any;
  onConfirm: any;
  smsCount: any;
}) => {
  if (!validationData) return null;

  const validNumbers = validationData.uniqueValidNumbers.length;
  const totalSmsCount = validNumbers * smsCount;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-5 rounded-xl shadow-xl w-[450px] animate-fade-in">
        <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
          📊 SMS Summary
        </h2>

        {/* Grid Layout for Compact Design */}
        <div className="grid gap-2">
          <InfoBox
            icon={<FaCheckCircle />}
            color="green"
            label="Valid Number"
            value={validNumbers}
          />
          <InfoBox
            icon={<FaExclamationTriangle />}
            color="yellow"
            label="Duplicate Number"
            value={validationData.duplicateNumbers.length}
          />
          <InfoBox
            icon={<FaTimesCircle />}
            color="red"
            label="Invalid Number"
            value={validationData.invalidNumbers.length}
          />
          <InfoBox
            icon={<FaSms />}
            color="blue"
            label="Total SMS Count"
            value={totalSmsCount}
            fullWidth
          />
        </div>

        {/* Full-Width Buttons */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div>
            <button
              onClick={onClose}
              className="w-full px-3 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 text-sm"
            >
              🔙 Back
            </button>
          </div>
          <div className="col-span-2">
            <button
              onClick={onConfirm}
              disabled={validNumbers === 0}
              className={`w-full px-3 py-2 text-sm rounded-md text-white ${validNumbers > 0
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-400 cursor-not-allowed"
                }`}
            >
              ✅ Confirm & Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Reusable Compact Box Component
const InfoBox = ({
  icon,
  color,
  label,
  value,
  fullWidth = true,
}: {
  icon: JSX.Element;
  color: string;
  label: string;
  value: number;
  fullWidth?: boolean;
}) => {
  const colors: any = {
    gray: "bg-gray-100 border-gray-300 text-gray-800",
    green: "bg-green-100 border-green-300 text-green-800",
    yellow: "bg-yellow-100 border-yellow-300 text-yellow-800",
    red: "bg-red-100 border-red-300 text-red-800",
    blue: "bg-blue-100 border-blue-300 text-blue-800",
  };

  return (
    <div
      className={`flex items-center p-2 rounded-lg border ${colors[color]} ${fullWidth ? "col-span-2" : ""
        }`}
    >
      <div className="text-lg mr-2">{icon}</div>
      <div className="text-sm">
        <p>{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
    </div>
  );
};
