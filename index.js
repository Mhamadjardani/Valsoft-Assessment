const express = require("express");
const watcher = require("./services/watcher.service.js");
const app = express();
app.use(express.json());
