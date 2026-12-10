const paiseToRupees = (paise) => {
  if (paise === null || paise === undefined || isNaN(Number(paise))) {
    return 0;
  }
  return Number((Number(paise) / 100).toFixed(2));
};

export const formatINR = (paise, includeSymbol = true) => {
  const rupees = paiseToRupees(paise);
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);

  return includeSymbol ? `₹${formatted}` : formatted;
};
