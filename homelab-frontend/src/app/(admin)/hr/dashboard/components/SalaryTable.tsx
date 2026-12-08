import { getAllSalaries } from "@/api-services/salary/getAllSalaries";
import { format } from "date-fns";

export default async function SalaryTable() {
  const { data: salaries } = await getAllSalaries("sort=-createdAt&limit=10&fields=paid createdAt paymentStatus employee.name employee.designation employee.department");

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-800 mb-3">Recent Salaries</h2>
      <div className="w-full overflow-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead>
            <tr className="bg-gray-100">
              <th className="py-1.5 px-3 text-left font-medium text-gray-600 border-b">
                Sl
              </th>
              <th className="py-1.5 px-3 text-left font-medium text-gray-600 border-b">
                Name
              </th>
              <th className="py-1.5 px-3 text-left font-medium text-gray-600 border-b">
                Department
              </th>
              <th className="py-1.5 px-3 text-left font-medium text-gray-600 border-b">
                Salary
              </th>
              <th className="py-1.5 px-3 text-left font-medium text-gray-600 border-b">
                Payment Date
              </th>
              <th className="py-1.5 px-3 text-left font-medium text-gray-600 border-b">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {salaries.map((record: any, index: number) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="py-1.5 px-3 border-b">{index + 1}.</td>
                <td className="py-1.5 px-3 border-b leading-tight">
                  <span className="text-gray-700">
                    {record.employee[0]?.name}
                  </span>{" "}
                  <br />
                  <span className="text-gray-500">
                    {record.employee[0]?.designation}
                  </span>
                </td>
                <td className="py-1.5 px-3 border-b">
                  {record.employee[0]?.department}
                </td>
                <td className="py-1.5 px-3 border-b">{record?.paid}</td>
                <td className="py-1.5 px-3 border-b">
                  {format(record?.createdAt, "dd/MM/y p")}
                </td>
                <td className="py-1.5 px-3 border-b">
                  <span
                    className={`px-2 py-1 rounded-full text-sm ${record.paymentStatus === "paid"
                      ? "bg-green-100 text-green-800"
                      : "bg-yellow-100 text-yellow-800"
                      }`}
                  >
                    {record?.paymentStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
