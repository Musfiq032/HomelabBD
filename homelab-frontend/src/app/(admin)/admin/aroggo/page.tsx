'use client'

import React from "react";
import datasRaw from "./data.json";
const datas: any[] = Array.isArray(datasRaw) ? datasRaw : [];
import Table from "@/components/ui/table/Table";



const columns = [
    {
        key: "name.en",
        label: "Name",
        render: (row: any) => (
            <div className="">
                {/* <div className="max-w-44"> */}
                {row?.name.en}
            </div>
        )
    },
    {
        key: "description.en",
        label: "Description",
        render: (row: any) => (
            <div className="">
                {/* <div className="max-w-96"> */}
                {row?.description?.en}
            </div>
        )
    },
    {
        key: "sampleRequirements",
        label: "Sample",
        render: (row: any) => (
            <div className="capitalize">
                {row?.sampleRequirements[0]?.en}
            </div>
        )
    },
    {
        key: "reportAvailableHour",
        label: "Report",
        render: (row: any) => (
            <div>
                {row?.reportAvailableHour} hours
            </div>
        )
    },
    {
        key: "lab",
        label: "Lab",
        render: (row: any) => (
            <div className="text-nowrap">
                {row?.vendorLabItems?.filter((item: any) => item?.status === 'active').map((item: any) => <ul>
                    <li className="border-b">{item?.vendor?.name?.en}</li>
                </ul>)}
            </div>
        )
    },
    {
        key: "price",
        label: "Price",
        render: (row: any) => (
            <div>
                {row?.vendorLabItems?.filter((item: any) => item?.status === 'active').map((item: any) => <ul>
                    <li className="border-b">{item?.regularPrice}</li>
                </ul>)}
            </div>
        )
    },
    {
        key: "B2B",
        label: "B2B",
        render: (row: any) => (
            <div>
                {row?.vendorLabItems?.filter((item: any) => item?.status === 'active').map((item: any) => <ul>
                    <li className="border-b">{item?.basePrice}</li>
                </ul>)}
            </div>
        )
    },
    // {
    //     key: "status",
    //     label: "Status",
    //     render: (row: any) => (
    //         <div>
    //             {row?.vendorLabItems.map((item: any) => <ul>
    //                 <li className={`border-b capitalize ${item?.status === 'active' ? 'text-green-700' : 'text-red-500'}`}>{item?.status}</li>
    //             </ul>)}
    //         </div>
    //     )
    // },
]

const App: React.FC = () => {
    return (
        <div className="px-3 pb-3 card">
            <Table
                title="Aroggo Test list"
                columns={columns}
                caption={
                    <div className="not-print:hidden text-2xl font-bold">
                        Aroggo Test price
                    </div>
                }
                data={datas}
                uniqueKey="id"
                customTdClass="border border-gray-300"
                responsive
                search
                sort
                print
                serialized
                tableHover
                filterColumns
                tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-165px)]"
                backBtn={true}
            />

        </div>
    );
};

export default App;
