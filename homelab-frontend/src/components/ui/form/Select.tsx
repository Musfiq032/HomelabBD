import cn from "@/lib/cn";

export default function Select({
  options,
  title = "-- select one --",
  name,
  label,
  inline,
  inlineClassName,
  defaultValue,
  value,
  className,
  onChange,
  labelClassName,
  disabled = false,
  required = false,
}: {
  options: { title: string; value: any }[];
  title?: string;
  name?: string;
  label?: React.ReactNode | string;
  inline?: boolean;
  inlineClassName?: string;
  defaultValue?: string | number;
  value?: string | number;
  className?: string;
  onChange?: any;
  labelClassName?: string;
  disabled?: boolean;
  required?: boolean;
}) {
  return (
    <div
      className={cn(
        inline ? "sm:flex items-center whitespace-nowrap gap-4" : "",
        inlineClassName
      )}
    >
      {label && (
        <label
          className={cn(
            "block text-sm font-semibold text-textPrimary mb-1",
            labelClassName
          )}
        >
          {label}
        </label>
      )}
      <select
        defaultValue={defaultValue}
        value={value}
        name={name}
        onChange={onChange ? (e) => onChange(e) : undefined}
        className={cn(
          "text-base block w-full border border-gray-200 rounded text-textPrimary placeholder:text-textSecondary py-1 px-2 min-h-[34px]",
          className
        )}
        disabled={disabled}
        required={required}
      >
        {title !== "" && <option value="">{title}</option>}
        {options.map((item: any, index: number) => (
          <option key={index} value={item.value}>
            {item.title}
          </option>
        ))}
      </select>
    </div>
  );
}
