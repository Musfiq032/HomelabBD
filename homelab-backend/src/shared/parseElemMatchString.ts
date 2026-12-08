export default function parseElemMatchMatchStage(input: string): Record<string, any> {
  // Example: priceVariant.hospital=Thyrocare hospital and diagnostic center,price=500

  const parts = input.split(',');
  if (parts.length === 0) return {};

  // Parse the first part to extract array field
  const [arrayPath, ...restConditions] = parts;
  const [arrayField, firstKeyValue] = arrayPath.split('.');

  const matchObj: Record<string, any> = {};

  // Add first condition
  const [firstKey, firstValue] = firstKeyValue.split('=');
  matchObj[firstKey.trim()] = parseValue(firstValue);

  // Parse rest conditions (field=value)
  restConditions.forEach(condition => {
    const [key, value] = condition.split('=');
    if (key && value) {
      matchObj[key.trim()] = parseValue(value);
    }
  });

  return {
    $match: {
      [arrayField]: {
        $elemMatch: matchObj,
      },
    },
  };
}

function parseValue(value: string): any {
  const trimmed = value.trim();

  // convert to number if possible
  if (!isNaN(Number(trimmed))) {
    return Number(trimmed);
  }

  // convert to boolean
  if (trimmed.toLowerCase() === 'true') return true;
  if (trimmed.toLowerCase() === 'false') return false;

  return trimmed; // string
}
