import { getUserServer } from "@/lib/user";
import ReportsAndPrintingForm from "./components/ReportsAndPrintingForm";

export default async function ReportsAndPrinting() {
  const user = await getUserServer();
  return (
    <div className="card pb-4 max-w-5xl mx-auto">
      <ReportsAndPrintingForm user={user} />
    </div>
  );
}
