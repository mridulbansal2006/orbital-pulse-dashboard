import { createServer } from "node:http";
import { URL } from "node:url";
import {
  handleAstrosRequest,
  handleChatRequest,
  handleIssNowRequest,
  handleNewsRequest,
  handleReverseGeocodeRequest,
} from "./api-core.mjs";

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Content-Type": "application/json",
  });
  res.end(JSON.stringify(data));
}

async function readJsonBody(req) {
  const chunks = [];

  for await (const chunk of req) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString("utf8");

  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    const error = new Error("Invalid JSON body.");
    error.statusCode = 400;
    throw error;
  }
}

const server = createServer(async (req, res) => {
  if (!req.url || !req.method) {
    sendJson(res, 400, { message: "Invalid request." });
    return;
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    });
    res.end();
    return;
  }

  const url = new URL(req.url, "http://localhost:8787");

  try {
    if (req.method === "GET" && url.pathname === "/api/iss-now") {
      const result = await handleIssNowRequest();
      sendJson(res, result.status, result.data);
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/astros") {
      const result = await handleAstrosRequest();
      sendJson(res, result.status, result.data);
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/reverse-geocode") {
      const result = await handleReverseGeocodeRequest({
        lat: url.searchParams.get("lat"),
        lon: url.searchParams.get("lon"),
      });
      sendJson(res, result.status, result.data);
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/news") {
      const result = await handleNewsRequest({
        category: url.searchParams.get("category"),
      });
      sendJson(res, result.status, result.data);
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/chat") {
      const body = await readJsonBody(req);
      const result = await handleChatRequest(body);
      sendJson(res, result.status, result.data);
      return;
    }

    sendJson(res, 404, { message: "Route not found." });
  } catch (error) {
    const status =
      typeof error?.statusCode === "number" ? error.statusCode : 500;

    sendJson(res, status, {
      message: status === 400 ? "Invalid request." : "Dev API server failed.",
      detail: error instanceof Error ? error.message : "Unexpected error.",
    });
  }
});

server.listen(8787, "127.0.0.1", () => {
  console.log("Local API proxy listening on http://127.0.0.1:8787");
});
