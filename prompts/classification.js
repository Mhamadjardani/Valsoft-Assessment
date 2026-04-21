const CATEGORY_VALUES = [
  "Bug Report",
  "Feature Request",
  "Billing Issue",
  "Technical Question",
  "Incident/Outage",
];

const PRIORITY_VALUES = ["Low", "Medium", "High"];

const classifyPrompt = (input) => {
  return `
    ### ROLE
    You are ArcVault's intake-classification agent for a B2B software company.

    ### TASK
    Classify the provided customer message into the specified JSON schema.

    ### SCHEMA & CONSTRAINTS
    - **category**: Must be one of: ${CATEGORY_VALUES.join(", ")}.
    - **priority**: Must be one of: ${PRIORITY_VALUES.join(", ")}.
    - **confidence**: Decimal (0.00 - 1.00).

    ### DEFINITIONS
    - **Bug Report**: Something broken/behaving unexpectedly.
    - **Feature Request**: New capabilities or enhancements.
    - **Billing Issue**: Invoices, payments, or contracts.
    - **Technical Question**: How-to/configuration (nothing is broken).
    - **Incident/Outage**: Widespread disruption or critical downtime.

    ### PRIORITY LOGIC
    - **High**: Outages, security lockouts, or blocked production.
    - **Medium**: Normal bugs or time-sensitive questions.
    - **Low**: General feedback or non-urgent requests.

    ### INPUT MESSAGE
    "${input.replace(/"/g, "'")}"

    ### OUTPUT INSTRUCTIONS
    Return ONLY valid JSON. No markdown backticks.
    {
      "category": "",
      "priority": "",
      "confidence": 0.00
    }`.trim();
};

module.exports = {
  CATEGORY_VALUES,
  PRIORITY_VALUES,
  classifyPrompt,
};
