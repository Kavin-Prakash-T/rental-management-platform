export const rupeesToPaise = (rupees) => {
  const numericAmount = Number(rupees);
  if (isNaN(numericAmount) || rupees === null || rupees === undefined || rupees === "") {
    return 0;
  }
  return Math.round(numericAmount * 100);
};

export const paiseToRupees = (paise) => {
  const numericAmount = Number(paise);
  if (isNaN(numericAmount) || paise === null || paise === undefined) {
    return 0;
  }
  return Number((numericAmount / 100).toFixed(2));
};

export const formatRupees = (rupees, options = {}) => {
  const numericAmount = Number(rupees);
  if (isNaN(numericAmount) || rupees === null || rupees === undefined) {
    return "₹0.00";
  }

  const {
    minimumFractionDigits = 2,
    maximumFractionDigits = 2,
  } = options;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(numericAmount);
};

export const formatCurrency = (paise, options = {}) => {
  return formatRupees(paiseToRupees(paise), options);
};

export const formatCurrencyCompact = (paise) => {
  const rupees = paiseToRupees(paise);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(rupees);
};

export default formatCurrency;
