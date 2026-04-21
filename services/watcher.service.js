const fs = require("fs");
const fsPromises = require("fs/promises");
const path = require("path");

const { processInboundMessage } = require("./pipeline.service.js");
const { OutputSchema } = require("../validator/schema.js");

const inboxFilePath = path.join(__dirname, "../input", "messages.json");
const resultsFilePath = path.join(__dirname, "../output", "results.json");

let isProcessing = false;
let rerunRequested = false;
let watchDebounceTimer = null;

const buildMessageKey = (message) => {
  return `${message.source}::${message.text}`;
};

const ensureJsonFile = async (filePath, defaultValue) => {
  await fsPromises.mkdir(path.dirname(filePath), { recursive: true });

  try {
    await fsPromises.access(filePath);
  } catch {
    await fsPromises.writeFile(
      filePath,
      JSON.stringify(defaultValue, null, 2),
      "utf8",
    );
  }
};

const readJsonArray = async (filePath) => {
  const raw = await fsPromises.readFile(filePath, "utf8");
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    throw new Error(`${filePath} must contain a JSON array.`);
  }

  return parsed;
};

const loadResults = async () => {
  await ensureJsonFile(resultsFilePath, []);
  return readJsonArray(resultsFilePath);
};

const saveResults = async (results) => {
  await fsPromises.writeFile(
    resultsFilePath,
    JSON.stringify(results, null, 2),
    "utf8",
  );
};

const processNewMessages = async () => {
  if (isProcessing) {
    rerunRequested = true;
    return;
  }

  isProcessing = true;

  try {
    await ensureJsonFile(inboxFilePath, []);

    const inboxMessages = await readJsonArray(inboxFilePath);
    const existingResults = await loadResults();
    const processedKeys = new Set(
      existingResults.map((result) =>
        buildMessageKey({
          source: result.source,
          text: result.rawMessage,
        }),
      ),
    );

    let hasNewResults = false;

    for (const message of inboxMessages) {
      if (
        !message ||
        typeof message.source !== "string" ||
        typeof message.text !== "string"
      ) {
        console.log("Skipping invalid inbox entry:", message);
        continue;
      }

      const messageKey = buildMessageKey(message);

      if (processedKeys.has(messageKey)) {
        continue;
      }

      const result = await processInboundMessage(message);

      OutputSchema.parse({
        source: result.source,
        rawMessage: result.rawMessage,
        category: result.category,
        priority: result.priority,
        confidence: result.confidence,
        entities: result.entities,
        destinationQueue: result.destinationQueue,
        escalationFlag: result.escalationFlag,
        escalationReason: result.escalationReason,
      });

      existingResults.push(result);
      processedKeys.add(messageKey);
      hasNewResults = true;
    }

    if (hasNewResults) {
      await saveResults(existingResults);
    }
  } catch (error) {
    console.error("Pipeline execution failed:", error);
  } finally {
    isProcessing = false;

    if (rerunRequested) {
      rerunRequested = false;
      await processNewMessages();
    }
  }
};

const scheduleProcessing = () => {
  clearTimeout(watchDebounceTimer);
  watchDebounceTimer = setTimeout(() => {
    processNewMessages();
  }, 300);
};

const startWatcher = async () => {
  await ensureJsonFile(inboxFilePath, []);
  await ensureJsonFile(resultsFilePath, []);

  console.log("Watcher started. Monitoring for new messages...");
  await processNewMessages();

  fs.watch(inboxFilePath, (eventType) => {
    if (eventType === "change" || eventType === "rename") {
      scheduleProcessing();
    }
  });
};

startWatcher().catch((error) => {
  console.log("Failed to start watcher:", error);
});
