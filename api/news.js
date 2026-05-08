import { handleNewsRequest } from "../server/api-core.mjs";

export default async function handler(req, res) {
  const result = await handleNewsRequest({
    category: req.query?.category,
  });

  res.status(result.status).json(result.data);
}
