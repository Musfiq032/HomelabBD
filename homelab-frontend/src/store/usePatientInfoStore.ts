import { create } from "zustand";
import { persist } from "zustand/middleware";

interface PatientInfoState {
  showPatientInfo: boolean;
  setShowPatientInfo: (value: boolean) => void;
}

export const usePatientInfoStore = create<PatientInfoState>()(
  persist(
    (set) => ({
      showPatientInfo: false, // Default value
      setShowPatientInfo: (value: boolean) => set({ showPatientInfo: value }),
    }),
    {
      name: "show-patient-info", // Key in localStorage
    }
  )
);
