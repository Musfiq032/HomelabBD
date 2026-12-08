export const reactSelectStyles = {
  control: (baseStyles: any) => ({
    ...baseStyles,
    minHeight: "auto",
    color: "#18181B",
    padding: "0px",
    border: "1px solid #e5e7eb",
  }),
  indicatorsContainer: (provided: any) => ({
    ...provided,
    padding: "0px",
    minHeight: "auto",
  }),
  dropdownIndicator: (provided: any) => ({
    ...provided,
    padding: "0px 4px",
  }),
  menuList: (provided: any) => ({
    ...provided,
    padding: "0px",
    margin: "0px",
    maxHeight: "200px",
    overflowY: "auto",
  }),
  option: (provided: any, state: any) => ({
    ...provided,
    padding: "2px 4px",
    margin: "0px",
    fontSize: "14px",
  }),
};
