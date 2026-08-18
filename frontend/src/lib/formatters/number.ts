export const formatCurrency = (value: number | null) => {
  if (value === null) {
    return "Not enough data";
  }

  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatPercent = (value: number | null) => {
  if (value === null) {
    return "Not enough data";
  }

  return new Intl.NumberFormat("en-PH", {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatNumber = (value: number | null) => {
  if (value === null) {
    return "Not enough data";
  }

  return new Intl.NumberFormat("en-PH", {
    maximumFractionDigits: 1,
  }).format(value);
};

export const formatMonths = (value: number | null) => {
  if (value === null) {
    return "Not enough data";
  }

  return `${formatNumber(value)} mo`;
};
