import { handleReverseGeocodeRequest } from "../server/api-core.mjs";

export default async function handler(req, res) {
  const result = await handleReverseGeocodeRequest({
    lat: req.query?.lat,
    lon: req.query?.lon,
  });

  res.status(result.status).json(result.data);
}
