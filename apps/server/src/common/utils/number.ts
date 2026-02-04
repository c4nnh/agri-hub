import { isDate } from "date-fns";

type DecimalRepresentation = {
  s: number;
  e: number;
  d: number[];
};

function isDecimal(value: unknown): value is DecimalRepresentation {
  if (value === null || typeof value !== "object") {
    return false;
  }
  const obj = value as Record<string, unknown>;
  const { s, e, d } = obj;
  return (
    typeof s === "number" &&
    typeof e === "number" &&
    Array.isArray(d) &&
    d.every((item) => typeof item === "number")
  );
}

function convertInternalToNumber({ s, e, d }: DecimalRepresentation): number {
  const base = 1e7;
  let fullNumber = BigInt(0);
  for (const chunk of d) {
    fullNumber = fullNumber * BigInt(base) + BigInt(chunk);
  }

  const fullStr = fullNumber.toString();
  const decimalPointIndex = e + 1;
  let resultStr: string;

  if (decimalPointIndex >= fullStr.length) {
    resultStr = fullStr + "0".repeat(decimalPointIndex - fullStr.length);
  } else if (decimalPointIndex > 0) {
    resultStr = fullStr.slice(0, decimalPointIndex) + "." + fullStr.slice(decimalPointIndex);
  } else {
    resultStr = "0." + "0".repeat(-decimalPointIndex) + fullStr;
  }

  if (s === -1) {
    resultStr = "-" + resultStr;
  }

  return Number(resultStr);
}

export function convertDecimal(value: unknown) {
  if (isDecimal(value)) {
    return convertInternalToNumber(value as DecimalRepresentation);
  }

  if (Array.isArray(value)) {
    return value.map(convertDecimal);
  }

  if (value && typeof value === "object" && !isDate(value)) {
    const result: Record<string, unknown> = {};
    for (const key in value) {
      result[key] = convertDecimal(value[key]);
    }
    return result;
  }

  return value;
}
