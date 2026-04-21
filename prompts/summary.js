const summarize = ({
  category,
  priority,
  confidence,
  entities,
  destinationQueue,
  escalationFlag,
  escalationReason = null,
  rawMessage,
}) => {
  return `
    ### ROLE
    You are ArcVault's intake-summary agent. You generate final triage records for our engineering and support teams.

    ### UPSTREAM DATA (DO NOT MODIFY)
    - **Category**: ${category}
    - **Priority**: ${priority}
    - **Confidence**: ${confidence}
    - **Entities**: ${JSON.stringify(entities)}
    - **Destination**: ${destinationQueue}
    - **Escalation**: ${escalationFlag} (Reason: ${escalationReason ?? "N/A"})

    ### SOURCE MESSAGE
    "${rawMessage.replace(/"/g, "'")}"

    ### TASK
    Generate a 2-3 sentence human-readable **summary** for the receiving team. 
    - Explain what the customer needs.
    - Reference key identifiers from the entities list.
    - Note the urgency based on the message content.

    ### OUTPUT FORMAT
    Return ONLY valid JSON. You must echo the upstream data exactly.
    {
      "category": "${category}",
      "priority": "${priority}",
      "confidence": ${confidence},
      "entities": ${JSON.stringify(entities)},
      "destinationQueue": "${destinationQueue}",
      "escalationFlag": ${escalationFlag},
      "escalationReason": ${escalationReason ? `"${escalationReason}"` : "null"},
      "summary": ""
    }`.trim();
};

module.exports = {
  summarize,
};
