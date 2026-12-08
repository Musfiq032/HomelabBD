import { getAllEmployees } from "@/api-services/employee/getAllEmployees";
import Image from "next/image";

export default async function Table() {
  const { data: employees } = await getAllEmployees("sort=-createdAt&limit=30&fields=name designation imgURL department status");

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-800 mb-3 ">Employee List</h2>
      <div className="2xl:max-h-80 max-h-52 overflow-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead className="sticky top-0">
            <tr className="bg-gray-100">
              <th className="py-2 px-3 text-left font-medium text-gray-600 border-b">
                Employee
              </th>
              <th className="py-2 px-3 text-left font-medium text-gray-600 border-b">
                Department
              </th>
              <th className="py-2 px-3 text-left font-medium text-gray-600 border-b">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee: any, index: number) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="py-2 px-3 border-b">
                  <div className="flex gap-2 items-center">
                    <div className="w-10 h-10 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden shrink-0">
                      {employee?.imgURL ? (
                        <Image
                          src={employee?.imgURL}
                          alt={employee?.name}
                          className="object-cover w-full h-full"
                          width={40}
                          height={40}
                        />
                      ) : (
                        <span className="text-gray-400 text-[10px] leading-none text-center">
                          No Image
                        </span>
                      )}
                    </div>
                    <div className="leading-tight">
                      <span>{employee?.name}</span> <br />{" "}
                      <span className="text-gray-500">{employee?.designation}</span>
                    </div>
                  </div>
                </td>
                <td className="py-2 px-3 border-b">{employee?.department}</td>
                <td className="py-2 px-3 border-b">{employee?.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
