const OpenAI = require("openai");
const dotenv = require("dotenv");
dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const callJsonPrompt = async (prompt) => {
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  const content = response.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("Model returned an empty response.");
  }

  try {
    return JSON.parse(content);
  } catch (error) {
    throw new Error(`Failed to parse model JSON response: ${error.message}`);
  }
};

module.exports = {
  callJsonPrompt,
};
