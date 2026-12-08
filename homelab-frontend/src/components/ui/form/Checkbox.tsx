import cn from "@/lib/cn";

export default function Checkbox({
  label,
  htmlFor,
  inlineClassName,
  className,
  labelClassName,
  id,
  name,
  onChange,
  value,
  defaultChecked,
  disabled,
  readOnly = false,
  checked = undefined,
}: {
  label?: React.ReactNode | string;
  htmlFor?: string;
  inlineClassName?: string;
  className?: string;
  labelClassName?: string;
  id?: string;
  name?: string;
  onChange?: any;
  value?: any;
  defaultChecked?: boolean;
  checked?: boolean;
  disabled?: boolean;
  readOnly?: boolean | undefined;
}) {
  return (
    <div className={cn("flex align-baseline gap-1.5", inlineClassName)}>
      <input
        id={id}
        name={name}
        type="checkbox"
        className={cn("rounded shadow-sm w-4 h-4", className)}
        value={value}
        defaultChecked={defaultChecked}
        onChange={onChange}
        disabled={disabled}
        readOnly={readOnly}
        checked={checked}
      />

      {label && (
        <label
          htmlFor={htmlFor}
          className={cn("text-textPrimary leading-tight", labelClassName)}
        >
          {label}
        </label>
      )}
    </div>
  );
}
