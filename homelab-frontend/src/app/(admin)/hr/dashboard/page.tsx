import Widget from "./components/Widget";
import Table from "./components/Table";
import SalaryTable from "./components/SalaryTable";
import Chart from "./components/Chart";
import {
  BuildingOffice2Icon,
  ClipboardDocumentListIcon,
  UserGroupIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";
import { getTotalActiveEmployeesByDepartment } from "@/api-services/employee/getTotalActiveEmployeesByDepartment";
import { sumArrayField } from "@/helpers/sumArrayField";
import { getAllDepartments } from "@/api-services/department/getAllDepartments";
import { getAllDesignations } from "@/api-services/designation/getAllDesignations";
import { Suspense } from "react";
import { getAllEmployees } from "@/api-services/employee/getAllEmployees";
import { subMonths, format, startOfMonth } from 'date-fns';

export default async function Dashboard() {
  const getLastThreeMonthsDate = (): string => {
    const threeMonthsAgo = subMonths(new Date(), 3); // Subtract 3 months from the current date
    const firstDayOfMonth = startOfMonth(threeMonthsAgo); // Get the first day of that month
    return format(firstDayOfMonth, 'yyyy-MM-dd'); // Format the date as "YYYY-MM-DD"
  };

  const [employeesByDepartments, allDepartments, allDesignations, newEmployees] = await Promise.all([
    getTotalActiveEmployeesByDepartment(),
    getAllDepartments('fields=_id&status=active'),
    getAllDesignations('fields=_id&status=active'),
    getAllEmployees(`fields=_id dateOfJoining&status=active&dateOfJoining[gte]=${getLastThreeMonthsDate()}`),
  ]);

  const totalEmployees = sumArrayField(employeesByDepartments?.data, 'totalEmployees')

  return (
    <div className="bg-gray-100 min-h-screen p-5">
      {/* Page Header */}
      <header className="mb-5">
        <h1 className="text-2xl font-bold text-gray-800">HR Dashboard</h1>
      </header>

      {/* Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <Widget
          title="Total Employees"
          value={totalEmployees | 0}
          bgColor="bg-blue-500"
          icon={<UserGroupIcon className="h-6 w-6 text-blue-500" />}
        />
        <Widget
          title="Total Departments"
          value={allDepartments?.meta?.total | 0}
          bgColor="bg-indigo-500"
          icon={<BuildingOffice2Icon className="h-6 w-6 text-indigo-500" />}
        />
        <Widget
          title="Total Designations"
          value={allDesignations?.meta?.total | 0}
          bgColor="bg-green-500"
          icon={<ClipboardDocumentListIcon className="h-6 w-6 text-green-500" />}
        />
        <Widget
          title="New Joiners"
          value={newEmployees?.meta?.total | 0}
          bgColor="bg-yellow-500"
          icon={<UserPlusIcon className="h-6 w-6 text-yellow-500" />}
        />
      </div>

      {/* Chart and Tables */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Chart */}
        <div className="bg-white rounded-lg shadow p-5">
          <Chart employeesByDepartments={employeesByDepartments?.data} />
        </div>

        {/* Employee Table */}
        <div className="bg-white rounded-lg shadow p-5">
          <Suspense>
            <Table />
          </Suspense>
        </div>
      </div>

      {/* Recent Salaries */}
      <div className="mt-5 bg-white rounded-lg shadow p-5">
        <Suspense>
          <SalaryTable />
        </Suspense>
      </div>
    </div>
  );
}
