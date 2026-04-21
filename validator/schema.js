const { z } = require("zod");

const OutputSchema = z.object({
  source: z.string(),
  rawMessage: z.string(),

  category: z.enum([
    "Bug Report",
    "Feature Request",
    "Billing Issue",
    "Technical Question",
    "Incident/Outage",
  ]),

  priority: z.enum(["Low", "Medium", "High"]),
  confidence: z.number(),

  entities: z.object({
    core: z.string(),
    identifiers: z.array(z.string()),
    urgency: z.string(),
  }),

  destinationQueue: z.string(),

  escalationFlag: z.boolean(),
  escalationReason: z.string().nullable(),
});

module.exports = {
  OutputSchema,
};
