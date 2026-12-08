export default function numberToWords(num: number): string {
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];

  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const scales = [
    "",
    "Thousand",
    "Million",
    "Billion",
    "Trillion",
    "Quadrillion",
    "Quintillion",
    "Sextillion",
    "Septillion",
    "Octillion",
    "Nonillion",
    "Decillion",
  ];

  if (num === 0) return "Zero";

  if (num < 0) return "Minus " + numberToWords(Math.abs(num));

  let word = "";
  let segments = [];

  let scaleIndex = 0;

  while (num > 0) {
    const remainder = num % 1000;

    if (remainder > 0) {
      let remainderWord = "";

      const hundredPart = Math.floor(remainder / 100);
      const tenPart = remainder % 100;
      const unitPart = remainder % 10;

      if (hundredPart > 0) {
        remainderWord += ones[hundredPart] + " Hundred ";
      }

      if (tenPart > 0) {
        if (tenPart < 20) {
          remainderWord += ones[tenPart] + " ";
        } else {
          remainderWord += tens[Math.floor(tenPart / 10)] + " ";
          if (unitPart > 0) {
            remainderWord += ones[unitPart] + " ";
          }
        }
      }

      remainderWord = remainderWord.trim() + " " + scales[scaleIndex];
      segments.unshift(remainderWord.trim());
    }

    num = Math.floor(num / 1000);
    scaleIndex++;
  }

  if (segments.length > 1) {
    word = segments.slice(0, -1).join(", ") + " And " + segments.slice(-1);
  } else {
    word = segments[0];
  }

  return word.trim();
}
