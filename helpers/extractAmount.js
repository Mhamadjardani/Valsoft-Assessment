const extractDollarAmounts = (message) => {
  const matches = String(message).match(/\$?\d[\d,]*(?:\.\d{1,2})?/g) || [];

  return matches
    .map((value) => Number.parseFloat(value.replace(/[$,]/g, "")))
    .filter((value) => Number.isFinite(value));
};

module.exports = {
  extractDollarAmounts,
};
