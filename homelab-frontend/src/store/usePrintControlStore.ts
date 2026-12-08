import { create } from "zustand";
import { persist } from "zustand/middleware";

// Store for printDiagnosticMoneyReceipt
interface PrintDiagnosticMoneyReceiptStore {
  printDiagnosticMoneyReceipt: boolean;
  setPrintDiagnosticMoneyReceipt: (value: boolean) => void;
}

export const usePrintDiagnosticMoneyReceiptStore =
  create<PrintDiagnosticMoneyReceiptStore>()(
    persist(
      (set) => ({
        printDiagnosticMoneyReceipt: true, // Default value
        setPrintDiagnosticMoneyReceipt: (value: boolean) =>
          set({ printDiagnosticMoneyReceipt: value }),
      }),
      {
        name: "print-diagnostic-money-receipt", // Key in localStorage
      }
    )
  );

// Store for printBarcode
interface PrintBarcodeStore {
  printBarcode: boolean;
  setPrintBarcode: (value: boolean) => void;
}

export const usePrintBarcodeStore = create<PrintBarcodeStore>()(
  persist(
    (set) => ({
      printBarcode: true, // Default value
      setPrintBarcode: (value: boolean) => set({ printBarcode: value }),
    }),
    {
      name: "print-barcode", // Key in localStorage
    }
  )
);
