import { handleIssNowRequest } from "../server/api-core.mjs";

export default async function handler(_req, res) {
  const result = await handleIssNowRequest();
  res.status(result.status).json(result.data);
}
