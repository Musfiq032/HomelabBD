export function calculateDOBToAge(dob: any) {
  if (!dob)
    return {
      age: null,
      ageStrng: "N/A",
    };

  const birthDate = new Date(dob);
  if (isNaN(birthDate.getTime()))
    return {
      age: null,
      ageStrng: "N/A",
    };

  const today = new Date();
  const yearDiff = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  const dayDiff = today.getDate() - birthDate.getDate();

  let years = yearDiff;
  let months = monthDiff;
  let days = dayDiff;

  if (dayDiff < 0) {
    months--;
    const prevMonthDays = new Date(
      today.getFullYear(),
      today.getMonth(),
      0
    ).getDate();
    days = prevMonthDays + dayDiff;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  // Format the result as Y, M, D
  return {
    age: {
      year: years,
      month: months,
      day: days,
    },
    ageString: `${years}y ${months}m ${days}d`,
  };
}
