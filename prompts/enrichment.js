const { PRIORITY_VALUES } = require("./classification");

const enrichPrompt = (message) => {
  return `
    ### ROLE
    You are ArcVault's intake-enrichment agent. Your task is to extract structured data from customer messages.

    ### EXTRACTION GOALS
    1. **core**: A single, factual, concise sentence summarizing the main issue.
    2. **identifiers**: An array of literal strings found in the text. 
      - Examples: Account IDs, Invoice numbers (e.g., "#8821"), Error codes (e.g., "403"), URLs, Product names, or Usernames.
      - Rule: Use an empty array [] if none are found. No duplicates.
    3. **urgency**: Choose one: ${PRIORITY_VALUES.join(", ")}.

    ### URGENCY CRITERIA
    - **High**: Outages, blocked access, or major workflow disruptions.
    - **Medium**: Standard bugs or time-sensitive configuration questions.
    - **Low**: General feedback or non-urgent feature requests.

    ### INPUT DATA
    Message: "${message.replace(/"/g, "'")}"

    ### OUTPUT FORMAT
    Return ONLY valid JSON.
    {
      "core": "",
      "identifiers": [],
      "urgency": ""
    }`.trim();
};

module.exports = {
  enrichPrompt,
};
