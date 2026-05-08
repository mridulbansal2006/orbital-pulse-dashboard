import { handleChatRequest } from "../server/api-core.mjs";

function parseBody(body) {
  if (typeof body === "string") {
    return JSON.parse(body || "{}");
  }

  return body || {};
}

export default async function handler(req, res) {
  let body;

  try {
    body = parseBody(req.body);
  } catch {
    res.status(400).json({
      message: "Invalid JSON body.",
      detail: null,
    });
    return;
  }

  const result = await handleChatRequest(body);
  res.status(result.status).json(result.data);
}
