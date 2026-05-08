import { loadLocalEnv } from "./load-env.mjs";

const FALLBACK_LOCATION = "Over ocean / remote region";
const DEFAULT_REQUEST_TIMEOUT_MS = 10000;
const ISS_CACHE_TTL_MS = 14000;
const ASTROS_CACHE_TTL_MS = 5 * 60 * 1000;
export const FALLBACK_CHAT_RESPONSE =
  "I can only answer using the current dashboard data, and that information is not available right now.";

export const NEWS_CATEGORIES = [
  "science",
  "technology",
  "space",
  "world",
  "business",
];

const NEWS_ENDPOINTS = {
  science:
    "https://newsapi.org/v2/top-headlines?category=science&language=en&pageSize=2",
  technology:
    "https://newsapi.org/v2/top-headlines?category=technology&language=en&pageSize=2",
  space:
    "https://newsapi.org/v2/everything?q=space&language=en&pageSize=2&sortBy=publishedAt",
  world:
    "https://newsapi.org/v2/everything?q=world&language=en&pageSize=2&sortBy=publishedAt",
  business:
    "https://newsapi.org/v2/top-headlines?category=business&language=en&pageSize=2",
};

const ISS_POSITION_ENDPOINTS = [
  "http://api.open-notify.org/iss-now.json",
  "http://api.open-notify.org/iss-now/",
  "http://api.open-notify.org/iss-now/v1/",
];

const ASTROS_ENDPOINTS = [
  "http://api.open-notify.org/astros.json",
  "http://api.open-notify.org/astros/",
  "http://api.open-notify.org/astros/v1/",
];

const WORLD_NEWS_QUERIES = {
  science: "science research",
  technology: "technology",
  space: "space astronomy",
  world: "world news",
  business: "business markets",
};

loadLocalEnv();

const responseCache = {
  iss: null,
  astros: null,
};

const LAST_KNOWN_ASTROS = {
  number: 12,
  people: [
    { craft: "ISS", name: "Oleg Kononenko" },
    { craft: "ISS", name: "Nikolai Chub" },
    { craft: "ISS", name: "Tracy Caldwell Dyson" },
    { craft: "ISS", name: "Matthew Dominick" },
    { craft: "ISS", name: "Michael Barratt" },
    { craft: "ISS", name: "Jeanette Epps" },
    { craft: "ISS", name: "Alexander Grebenkin" },
    { craft: "ISS", name: "Butch Wilmore" },
    { craft: "ISS", name: "Sunita Williams" },
    { craft: "Tiangong", name: "Li Guangsu" },
    { craft: "Tiangong", name: "Li Cong" },
    { craft: "Tiangong", name: "Ye Guangfu" },
  ],
};

const MOCK_NEWS = {
  science: [
    {
      title: "Arctic observatories report stronger aurora activity this week",
      source: { name: "Orbital Pulse Demo Wire" },
      author: "Demo Desk",
      publishedAt: "2026-05-08T05:20:00Z",
      description:
        "Researchers released fresh monitoring data showing a surge in visible aurora intensity across northern stations.",
      url: "https://example.com/demo/science/aurora-activity",
      urlToImage:
        "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
    },
    {
      title: "Ocean sensors help map remote climate shifts in near real time",
      source: { name: "Orbital Pulse Demo Wire" },
      author: "Demo Desk",
      publishedAt: "2026-05-08T03:10:00Z",
      description:
        "A new sensor network is improving scientists' ability to spot rapidly changing ocean conditions in remote regions.",
      url: "https://example.com/demo/science/ocean-sensors",
      urlToImage:
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
    },
  ],
  technology: [
    {
      title: "Satellite edge-compute boards push more processing into orbit",
      source: { name: "Orbital Pulse Demo Wire" },
      author: "Systems Lab",
      publishedAt: "2026-05-08T04:55:00Z",
      description:
        "Manufacturers are packing more resilient AI hardware into space-bound systems to reduce downlink latency.",
      url: "https://example.com/demo/technology/edge-compute",
      urlToImage:
        "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    },
    {
      title: "Open-source mapping stack gets lighter for field dashboards",
      source: { name: "Orbital Pulse Demo Wire" },
      author: "Systems Lab",
      publishedAt: "2026-05-08T01:40:00Z",
      description:
        "Maintainers shipped a smaller rendering bundle intended for real-time geospatial interfaces on limited hardware.",
      url: "https://example.com/demo/technology/mapping-stack",
      urlToImage:
        "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1200&q=80",
    },
  ],
  space: [
    {
      title: "Mission planners publish updated orbital maintenance window",
      source: { name: "Orbital Pulse Demo Wire" },
      author: "Flight Control Notes",
      publishedAt: "2026-05-08T06:05:00Z",
      description:
        "The latest mission planning brief outlines a revised maintenance slot for station support operations.",
      url: "https://example.com/demo/space/maintenance-window",
      urlToImage:
        "https://images.unsplash.com/photo-1446776709462-d6b525c57bd3?auto=format&fit=crop&w=1200&q=80",
    },
    {
      title: "Ground teams test new procedures for long-path telemetry review",
      source: { name: "Orbital Pulse Demo Wire" },
      author: "Flight Control Notes",
      publishedAt: "2026-05-08T02:15:00Z",
      description:
        "A simulation campaign focused on reviewing telemetry faster during dense orbital traffic windows.",
      url: "https://example.com/demo/space/telemetry-review",
      urlToImage:
        "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    },
  ],
  world: [
    {
      title: "Coastal agencies coordinate on resilient communications drills",
      source: { name: "Orbital Pulse Demo Wire" },
      author: "Global Affairs Desk",
      publishedAt: "2026-05-08T04:00:00Z",
      description:
        "Regional agencies are testing backup communications systems designed for extreme weather response.",
      url: "https://example.com/demo/world/communications-drills",
      urlToImage:
        "https://images.unsplash.com/photo-1517148815978-75f6acaaf32c?auto=format&fit=crop&w=1200&q=80",
    },
    {
      title: "Remote education networks expand bandwidth in underserved regions",
      source: { name: "Orbital Pulse Demo Wire" },
      author: "Global Affairs Desk",
      publishedAt: "2026-05-08T00:50:00Z",
      description:
        "A multi-country initiative is bringing improved connectivity to remote classrooms and clinics.",
      url: "https://example.com/demo/world/education-networks",
      urlToImage:
        "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80",
    },
  ],
  business: [
    {
      title: "Launch services insurers revise premiums after calmer quarter",
      source: { name: "Orbital Pulse Demo Wire" },
      author: "Market Watch",
      publishedAt: "2026-05-08T03:30:00Z",
      description:
        "Insurance analysts updated price models after a quieter launch quarter and steadier claims activity.",
      url: "https://example.com/demo/business/launch-insurance",
      urlToImage:
        "https://images.unsplash.com/photo-1444653614773-995cb1ef9efa?auto=format&fit=crop&w=1200&q=80",
    },
    {
      title: "Space analytics startups attract renewed operations funding",
      source: { name: "Orbital Pulse Demo Wire" },
      author: "Market Watch",
      publishedAt: "2026-05-08T01:05:00Z",
      description:
        "Investors are backing software firms that turn satellite and telemetry data into planning tools.",
      url: "https://example.com/demo/business/operations-funding",
      urlToImage:
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    },
  ],
};

function asNumber(value) {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === "string" && value.trim() === "") {
    return null;
  }

  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function getErrorMessage(error) {
  if (error?.name === "AbortError") {
    return "Request timed out.";
  }

  return error instanceof Error ? error.message : "Unexpected error.";
}

function withError(status, message, detail) {
  return {
    status,
    data: {
      message,
      detail,
    },
  };
}

async function fetchJson(url, options = {}) {
  const { timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS, ...fetchOptions } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response;

  try {
    response = await fetch(url, {
      ...fetchOptions,
      signal: fetchOptions.signal || controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }

  const rawBody = await response.text();
  let parsedBody = null;

  if (rawBody) {
    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      parsedBody = rawBody;
    }
  }

  if (!response.ok) {
    const detail =
      typeof parsedBody === "object" && parsedBody !== null
        ? parsedBody.error || parsedBody.message || JSON.stringify(parsedBody)
        : rawBody;
    throw new Error(
      `Request failed with status ${response.status}${
        detail ? `: ${String(detail).slice(0, 200)}` : ""
      }`,
    );
  }

  return parsedBody;
}

function requireCoordinate(value, label) {
  const numericValue = asNumber(value);

  if (numericValue === null) {
    throw new Error(`ISS ${label} is missing or invalid.`);
  }

  return numericValue;
}

function normalizeIssPosition(data) {
  const latitude = requireCoordinate(data?.iss_position?.latitude, "latitude");
  const longitude = requireCoordinate(data?.iss_position?.longitude, "longitude");
  const timestamp = asNumber(data?.timestamp) || Date.now() / 1000;

  return {
    latitude,
    longitude,
    timestamp,
  };
}

function readServerCache(key, ttlMs) {
  const cacheEntry = responseCache[key];

  if (!cacheEntry || Date.now() - cacheEntry.cachedAt > ttlMs) {
    return null;
  }

  return cacheEntry.data;
}

function writeServerCache(key, data) {
  responseCache[key] = {
    data,
    cachedAt: Date.now(),
  };

  return data;
}

async function fetchFirstAvailableJson(endpoints, options = {}) {
  const errors = [];

  for (const endpoint of endpoints) {
    try {
      return await fetchJson(endpoint, options);
    } catch (error) {
      errors.push(getErrorMessage(error));
    }
  }

  throw new Error(errors.filter(Boolean).join(" | ") || "All providers failed.");
}

function buildLocationName(geoResponse) {
  return (
    geoResponse?.address?.city ||
    geoResponse?.address?.town ||
    geoResponse?.address?.village ||
    geoResponse?.address?.county ||
    geoResponse?.address?.state ||
    geoResponse?.address?.country ||
    geoResponse?.display_name?.split(",").slice(0, 2).join(", ") ||
    FALLBACK_LOCATION
  );
}

function normalizeArticle(article, category, index, fallback = false) {
  return {
    id: `${category}-${index}-${article.publishedAt ?? "na"}`,
    category,
    title: article.title || "Untitled article",
    source: article.source?.name || "Unknown source",
    author: article.author || "Unknown author",
    publishedAt: article.publishedAt || new Date().toISOString(),
    description: article.description || "No description available.",
    imageUrl: article.urlToImage || null,
    url: article.url || "#",
    fallback,
  };
}

function compactDescription(value, fallback = "No description available.") {
  const description = String(value || fallback)
    .replace(/\s+/g, " ")
    .trim();

  if (description.length <= 320) {
    return description || fallback;
  }

  return `${description.slice(0, 317)}...`;
}

function normalizeWorldNewsArticle(article, category, index) {
  return {
    id: `${category}-${article.id ?? index}-${article.publish_date ?? "na"}`,
    category,
    title: article.title || "Untitled article",
    source: article.source || article.source_country || "World News API",
    author:
      article.author ||
      (Array.isArray(article.authors) && article.authors.length
        ? article.authors.join(", ")
        : "Unknown author"),
    publishedAt: article.publish_date || new Date().toISOString(),
    description: compactDescription(article.summary || article.text),
    imageUrl: article.image || null,
    url: article.url || "#",
    fallback: false,
  };
}

function buildNewsFallback(category, warning) {
  const fallbackArticles = (MOCK_NEWS[category] || []).map((article, index) =>
    normalizeArticle(article, category, index, true),
  );

  return {
    status: 200,
    data: {
      category,
      articles: fallbackArticles,
      provider: "fallback-demo",
      fallback: true,
      updatedAt: new Date().toISOString(),
      warning,
    },
  };
}

async function fetchNewsApiArticles(category, apiKey) {
  const payload = await fetchJson(NEWS_ENDPOINTS[category], {
    headers: {
      "X-Api-Key": apiKey,
    },
  });

  return Array.isArray(payload?.articles)
    ? payload.articles.map((article, index) =>
        normalizeArticle(article, category, index),
      )
    : [];
}

async function fetchWorldNewsArticles(category, apiKey) {
  const endpoint = new URL("https://api.worldnewsapi.com/search-news");
  endpoint.searchParams.set("text", WORLD_NEWS_QUERIES[category] || category);
  endpoint.searchParams.set("language", "en");
  endpoint.searchParams.set("number", "2");
  endpoint.searchParams.set("sort", "publish-time");
  endpoint.searchParams.set("sort-direction", "DESC");
  endpoint.searchParams.set("api-key", apiKey);

  const payload = await fetchJson(endpoint);

  return Array.isArray(payload?.news)
    ? payload.news.map((article, index) =>
        normalizeWorldNewsArticle(article, category, index),
      )
    : [];
}

function normalizeChatAnswer(rawAnswer) {
  const cleaned = String(rawAnswer || "")
    .replace(/^["']|["']$/g, "")
    .trim();

  if (!cleaned) {
    return FALLBACK_CHAT_RESPONSE;
  }

  if (
    cleaned.toLowerCase().includes("i can only answer using the current dashboard data")
  ) {
    return FALLBACK_CHAT_RESPONSE;
  }

  return cleaned;
}

async function fetchLegacyHuggingFaceAnswer(prompt, token) {
  const payload = await fetchJson(
    "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 300,
          temperature: 0.2,
          return_full_text: false,
        },
        options: {
          wait_for_model: true,
          use_cache: false,
        },
      }),
      timeoutMs: 25000,
    },
  );

  return Array.isArray(payload)
    ? payload[0]?.generated_text
    : payload?.generated_text || payload?.answer;
}

async function fetchRouterHuggingFaceAnswer({ dashboardData, question, token }) {
  const routerModel =
    process.env.VITE_AI_MODEL || process.env.AI_MODEL || "openai/gpt-oss-120b:fastest";
  const payload = await fetchJson(
    "https://router.huggingface.co/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: routerModel,
        messages: [
          {
            role: "system",
            content: [
              "You are a dashboard-only assistant.",
              "Answer only using the dashboard data supplied by the user.",
              `If the answer is unavailable, reply exactly: "${FALLBACK_CHAT_RESPONSE}"`,
              "Do not use outside knowledge.",
              "Do not guess.",
              "Keep the answer concise.",
            ].join(" "),
          },
          {
            role: "user",
            content: [
              "Dashboard data:",
              JSON.stringify(dashboardData, null, 2),
              "",
              `User question: ${String(question).trim()}`,
            ].join("\n"),
          },
        ],
        stream: false,
        max_tokens: 300,
        temperature: 0.2,
      }),
      timeoutMs: 25000,
    },
  );

  return {
    answer: payload?.choices?.[0]?.message?.content,
    model: routerModel,
  };
}

export async function handleIssNowRequest() {
  const cachedIss = readServerCache("iss", ISS_CACHE_TTL_MS);

  if (cachedIss) {
    return {
      status: 200,
      data: {
        ...cachedIss,
        cached: true,
      },
    };
  }

  try {
    const data = await fetchFirstAvailableJson(ISS_POSITION_ENDPOINTS);
    const position = normalizeIssPosition(data);

    return {
      status: 200,
      data: writeServerCache("iss", position),
    };
  } catch (error) {
    if (responseCache.iss?.data) {
      return {
        status: 200,
        data: {
          ...responseCache.iss.data,
          cached: true,
          warning: getErrorMessage(error),
        },
      };
    }

    return withError(500, "Unable to fetch ISS position.", getErrorMessage(error));
  }
}

export async function handleAstrosRequest() {
  const cachedAstros = readServerCache("astros", ASTROS_CACHE_TTL_MS);

  if (cachedAstros) {
    return {
      status: 200,
      data: {
        ...cachedAstros,
        cached: true,
      },
    };
  }

  try {
    const data = await fetchFirstAvailableJson(ASTROS_ENDPOINTS);
    const manifest = {
      number: Number(data?.number || 0),
      people: Array.isArray(data?.people) ? data.people : [],
    };

    return {
      status: 200,
      data: writeServerCache("astros", manifest),
    };
  } catch (error) {
    if (responseCache.astros?.data) {
      return {
        status: 200,
        data: {
          ...responseCache.astros.data,
          cached: true,
          warning: getErrorMessage(error),
        },
      };
    }

    return {
      status: 200,
      data: {
        ...LAST_KNOWN_ASTROS,
        cached: true,
        fallback: true,
        warning: `People in space endpoint unavailable. Showing last known manifest. ${getErrorMessage(error)}`,
      },
    };
  }
}

export async function handleReverseGeocodeRequest({ lat, lon }) {
  const latitude = asNumber(lat);
  const longitude = asNumber(lon);

  if (latitude === null || longitude === null) {
    return withError(400, "Latitude and longitude are required.", null);
  }

  try {
    const endpoint = new URL("https://nominatim.openstreetmap.org/reverse");
    endpoint.searchParams.set("format", "json");
    endpoint.searchParams.set("lat", String(latitude));
    endpoint.searchParams.set("lon", String(longitude));

    const data = await fetchJson(endpoint, {
      headers: {
        "User-Agent": "orbital-pulse-dashboard/1.0 (educational assignment)",
      },
    });

    return {
      status: 200,
      data: {
        locationName: buildLocationName(data),
        source: "nominatim",
      },
    };
  } catch (error) {
    return {
      status: 200,
      data: {
        locationName: FALLBACK_LOCATION,
        source: "fallback",
        warning: getErrorMessage(error),
      },
    };
  }
}

export async function handleNewsRequest({ category }) {
  const requestedCategory = String(category || "").toLowerCase();

  if (!NEWS_CATEGORIES.includes(requestedCategory)) {
    return withError(400, "Unsupported news category.", null);
  }

  const newsApiKey = process.env.NEWS_API_KEY || process.env.VITE_NEWS_API_KEY;
  const worldNewsApiKey =
    process.env.WORLD_NEWS_API_KEY ||
    process.env.VITE_WORLD_NEWS_API_KEY ||
    newsApiKey;

  if (!newsApiKey && !worldNewsApiKey) {
    return buildNewsFallback(
      requestedCategory,
      "News API key missing. Using fallback demo data.",
    );
  }

  let primaryError = null;

  try {
    const articles = await fetchNewsApiArticles(requestedCategory, newsApiKey);

    if (!articles.length) {
      throw new Error("Primary news provider returned no articles.");
    }

    return {
      status: 200,
      data: {
        category: requestedCategory,
        articles,
        provider: "newsapi",
        fallback: false,
        updatedAt: new Date().toISOString(),
      },
    };
  } catch (error) {
    primaryError = getErrorMessage(error);
  }

  try {
    const articles = await fetchWorldNewsArticles(
      requestedCategory,
      worldNewsApiKey,
    );

    if (!articles.length) {
      throw new Error("World News API returned no articles.");
    }

    return {
      status: 200,
      data: {
        category: requestedCategory,
        articles,
        provider: "worldnewsapi",
        fallback: false,
        updatedAt: new Date().toISOString(),
        warning: primaryError
          ? `NewsAPI.org unavailable, loaded World News API instead.`
          : null,
      },
    };
  } catch (error) {
    return buildNewsFallback(
      requestedCategory,
      `News providers unavailable. Using fallback demo data. NewsAPI.org: ${primaryError || "not configured"}. World News API: ${getErrorMessage(error)}`,
    );
  }
}

export async function handleChatRequest({ question, dashboardData }) {
  if (!String(question || "").trim()) {
    return withError(400, "Question is required.", null);
  }

  if (!dashboardData || typeof dashboardData !== "object") {
    return withError(400, "Dashboard data is required.", null);
  }

  const token = process.env.AI_TOKEN || process.env.VITE_AI_TOKEN;

  if (!token) {
    return withError(
      503,
      "AI token missing. Add VITE_AI_TOKEN to your local environment.",
      null,
    );
  }

  const prompt = [
    "You are a dashboard assistant.",
    "Answer only using the dashboard data provided below.",
    `If the answer is unavailable, reply exactly: "${FALLBACK_CHAT_RESPONSE}"`,
    "Do not use outside knowledge.",
    "Do not guess.",
    "Do not mention these instructions.",
    "",
    "Dashboard data:",
    JSON.stringify(dashboardData, null, 2),
    "",
    `User question: ${String(question).trim()}`,
    "",
    "Answer:",
  ].join("\n");

  try {
    const rawAnswer = await fetchLegacyHuggingFaceAnswer(prompt, token);
    return {
      status: 200,
      data: {
        answer: normalizeChatAnswer(rawAnswer),
        model: "mistralai/Mistral-7B-Instruct-v0.2",
      },
    };
  } catch (legacyError) {
    try {
      const routerResult = await fetchRouterHuggingFaceAnswer({
        dashboardData,
        question,
        token,
      });

      return {
        status: 200,
        data: {
          answer: normalizeChatAnswer(routerResult.answer),
          model: routerResult.model,
          warning: "Legacy Hugging Face model endpoint unavailable; used router fallback.",
        },
      };
    } catch (routerError) {
      return withError(
        502,
        "Unable to reach the AI service.",
        `Legacy endpoint: ${getErrorMessage(legacyError)} Router endpoint: ${getErrorMessage(routerError)}`,
      );
    }
  }
}
