const { classifyPrompt } = require("../prompts/classification");
const { enrichPrompt } = require("../prompts/enrichment");
const { summarize } = require("../prompts/summary");
const { callJsonPrompt } = require("../helpers/callPrompt");
const { checkEscalation } = require("../helpers/checkEscalation");

const ESCALATION_QUEUE = "Escalation Queue";
const ROUTE_MAP = {
  "Bug Report": "Engineering",
  "Incident/Outage": "Engineering",
  "Feature Request": "Product",
  "Billing Issue": "Billing",
  "Technical Question": "IT/Security",
};

const classifyMessage = async (message) => {
  return callJsonPrompt(classifyPrompt(message));
};

const enrichMessage = async (message) => {
  return callJsonPrompt(enrichPrompt(message));
};

const routeMessage = (category) => {
  return ROUTE_MAP[category] || "General";
};

const generateSummary = async (record) => {
  const summaryResult = await callJsonPrompt(summarize(record));

  return {
    ...record,
    summary: summaryResult.summary,
  };
};

const processInboundMessage = async ({ source, text }) => {
  const rawMessage = text;

  const classification = await classifyMessage(rawMessage);
  const entities = await enrichMessage(rawMessage);

  const standardDestination = routeMessage(classification.category);
  const escalation = checkEscalation({
    confidence: classification.confidence,
    message: rawMessage,
  });

  const record = {
    source,
    rawMessage,
    category: classification.category,
    priority: classification.priority,
    confidence: classification.confidence,
    entities,
    destinationQueue: escalation.flag ? ESCALATION_QUEUE : standardDestination,
    escalationFlag: escalation.flag,
    escalationReason: escalation.reason,
  };

  return generateSummary(record);
};

module.exports = {
  ESCALATION_QUEUE,
  classifyMessage,
  enrichMessage,
  routeMessage,
  checkEscalation,
  generateSummary,
  processInboundMessage,
};
