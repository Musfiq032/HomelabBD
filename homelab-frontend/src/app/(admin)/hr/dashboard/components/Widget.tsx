import { ReactNode } from "react";

interface WidgetProps {
  title: ReactNode | string;
  value: any;
  bgColor: string;
  icon: ReactNode;
}

export default function Widget({ title, value, bgColor, icon }: WidgetProps) {
  return (
    <div className={`flex items-center p-5 rounded-lg text-white ${bgColor} shadow`}>
      <div className={`w-12 h-12 flex items-center justify-center bg-white bg-opacity-20 rounded-full mr-4`}>
        {icon}
      </div>
      <div>
        <h3 className="2xl:text-lg text-base font-medium whitespace-nowrap">{title}</h3>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
}
