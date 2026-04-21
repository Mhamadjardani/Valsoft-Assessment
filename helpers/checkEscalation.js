const { extractDollarAmounts } = require("./extractAmount");

const checkEscalation = ({ confidence, message }) => {
  const text = String(message || "").toLowerCase();

  if (typeof confidence === "number" && confidence < 0.7) {
    return { flag: true, reason: "Low confidence classification" };
  }

  if (
    text.includes("outage") ||
    text.includes("down for all users") ||
    text.includes("multiple users") ||
    text.includes("service is down")
  ) {
    return { flag: true, reason: "Possible outage or broad customer impact" };
  }

  const amounts = extractDollarAmounts(message);
  if (
    text.includes("billing error") &&
    amounts.some((amount) => amount > 500)
  ) {
    return { flag: true, reason: "Billing error exceeds $500" };
  }

  return { flag: false, reason: null };
};

module.exports = {
  checkEscalation,
};
