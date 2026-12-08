// Function to detect encoding for sms
export const detectEncoding = (text: string): 'GSM_7BIT_EX' | 'UTF-16' => {
  const GSM_7BIT =
    '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞ\x1BÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';
  const GSM_7BIT_EXTENDED = '^{}\\[~]|€';

  for (let char of text) {
    if (!GSM_7BIT.includes(char) && !GSM_7BIT_EXTENDED.includes(char)) {
      return 'UTF-16'; // If any character is not in GSM 7-bit, it's UTF-16
    }
  }
  return 'GSM_7BIT_EX';
};

// Function to calculate SMS count and limit
export const calculateSmsInfo = (text: string) => {
  const encoding = detectEncoding(text);
  let maxChars = encoding === 'GSM_7BIT_EX' ? 458 : 200;
  let smsCount = 1;
  let remaining = 0;

  if (encoding === 'GSM_7BIT_EX') {
    if (text.length <= 160) {
      smsCount = 1;
      remaining = Math.max(160 - text.length, 0);
    } else if (text.length <= 305) {
      smsCount = 2;
      remaining = Math.max(305 - text.length, 0);
    } else {
      smsCount = 3;
      remaining = Math.max(458 - text.length, 0);
    }
  } else {
    // UTF-16
    if (text.length <= 70) {
      smsCount = 1;
      remaining = Math.max(70 - text.length, 0);
    } else if (text.length <= 134) {
      smsCount = 2;
      remaining = Math.max(134 - text.length, 0);
    } else {
      smsCount = 3;
      remaining = Math.max(200 - text.length, 0);
    }
  }

  let limitedText = text.slice(0, maxChars); // Trim excess

  return { encoding, smsCount, remaining, limitedText };
};
