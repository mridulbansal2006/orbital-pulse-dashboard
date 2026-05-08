import { useEffect, useRef, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { sendChatPrompt } from "../services/aiService";

const FALLBACK_RESPONSE =
  "I can only answer using the current dashboard data, and that information is not available right now.";

const DASHBOARD_KEYWORDS = [
  "iss",
  "international space station",
  "latitude",
  "longitude",
  "coordinate",
  "coordinates",
  "speed",
  "trajectory",
  "position",
  "location",
  "map",
  "orbit",
  "orbital",
  "tracked",
  "astronaut",
  "crew",
  "spacecraft",
  "people in space",
  "onboard",
  "aboard",
  "news",
  "headline",
  "headlines",
  "article",
  "articles",
  "source",
  "author",
  "published",
  "science",
  "technology",
  "business",
  "world",
  "chart",
  "graph",
  "dashboard",
];

const RELATED_PATTERNS = [
  /where is (the )?iss/i,
  /where is it now/i,
  /how fast/i,
  /how many people/i,
  /who is onboard/i,
  /who is aboard/i,
  /who.*crew/i,
  /crew\??$/i,
  /latest headlines?/i,
];

function createMessage(role, content) {
  return {
    id:
      globalThis.crypto?.randomUUID?.() ||
      `${role}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    role,
    content,
    createdAt: new Date().toISOString(),
  };
}

function buildWelcomeMessage() {
  return createMessage(
    "assistant",
    "Ask about the ISS, the crew in space, or the news currently loaded on this dashboard. I stay grounded in the live dashboard state only.",
  );
}

function isDashboardQuestion(question) {
  const normalized = question.trim().toLowerCase();

  return (
    DASHBOARD_KEYWORDS.some((keyword) => normalized.includes(keyword)) ||
    RELATED_PATTERNS.some((pattern) => pattern.test(normalized))
  );
}

function hasDashboardData(dashboardData) {
  return Boolean(
    dashboardData?.iss ||
      dashboardData?.peopleInSpace?.crew?.length ||
      dashboardData?.news?.articles?.length ||
      dashboardData?.charts?.speedHistory?.length,
  );
}

function buildCrewAnswer(dashboardData) {
  const crew = dashboardData?.peopleInSpace?.crew || [];
  const total = dashboardData?.peopleInSpace?.total || crew.length;

  if (!crew.length && !total) {
    return null;
  }

  if (!crew.length) {
    return `The current dashboard data shows ${total} people in space, but crew names are not loaded yet.`;
  }

  const crewList = crew
    .map((person) => `${person.name}${person.craft ? ` (${person.craft})` : ""}`)
    .join(", ");

  return `The current dashboard data shows ${total} people in space: ${crewList}.`;
}

function buildIssAnswer(dashboardData, question) {
  const iss = dashboardData?.iss;

  if (!iss) {
    return null;
  }

  const normalized = question.toLowerCase();
  const wantsSpeed = normalized.includes("speed") || normalized.includes("fast");
  const wantsLocation =
    normalized.includes("where") ||
    normalized.includes("location") ||
    normalized.includes("over");
  const wantsCoordinates =
    normalized.includes("coordinate") ||
    normalized.includes("latitude") ||
    normalized.includes("longitude") ||
    normalized.includes("position") ||
    normalized.includes("iss");

  if (wantsSpeed && !wantsCoordinates && !wantsLocation) {
    return `The ISS speed in the current dashboard data is ${iss.speed}.`;
  }

  if (wantsLocation && !wantsCoordinates && !wantsSpeed) {
    return `The ISS is currently shown over ${iss.readableLocation}.`;
  }

  return `The ISS is currently at ${iss.latitude}, ${iss.longitude}. Speed: ${iss.speed}. Location: ${iss.readableLocation}.`;
}

function buildNewsAnswer(dashboardData) {
  const articles = dashboardData?.news?.articles || [];

  if (!articles.length) {
    return null;
  }

  const articleList = articles
    .slice(0, 5)
    .map((article, index) => `${index + 1}. ${article.title} (${article.source})`)
    .join("\n");

  return `There are ${dashboardData.news.totalArticles} loaded news articles. Top loaded headlines:\n${articleList}`;
}

function getDashboardAnswer(question, dashboardData) {
  const normalized = question.toLowerCase();

  if (
    normalized.includes("crew") ||
    normalized.includes("astronaut") ||
    normalized.includes("people in space") ||
    normalized.includes("onboard") ||
    normalized.includes("aboard")
  ) {
    return buildCrewAnswer(dashboardData);
  }

  if (
    normalized.includes("iss") ||
    normalized.includes("coordinate") ||
    normalized.includes("latitude") ||
    normalized.includes("longitude") ||
    normalized.includes("speed") ||
    normalized.includes("where") ||
    normalized.includes("location")
  ) {
    return buildIssAnswer(dashboardData, question);
  }

  if (
    normalized.includes("news") ||
    normalized.includes("headline") ||
    normalized.includes("article") ||
    normalized.includes("source") ||
    normalized.includes("author")
  ) {
    return buildNewsAnswer(dashboardData);
  }

  return null;
}

export default function Chatbot({ dashboardData, onNotify }) {
  const [messages, setMessages] = useLocalStorage("orbital-pulse-chat-v2", [
    buildWelcomeMessage(),
  ]);
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  function appendMessage(message) {
    setMessages((currentMessages) => [...currentMessages, message].slice(-30));
  }

  function clearChat() {
    setMessages([buildWelcomeMessage()]);
    onNotify?.({
      type: "info",
      title: "Chat cleared",
      message: "Saved dashboard chat history was removed.",
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const question = draft.trim();

    if (!question || isTyping) {
      return;
    }

    appendMessage(createMessage("user", question));
    setDraft("");

    if (!hasDashboardData(dashboardData) || !isDashboardQuestion(question)) {
      appendMessage(createMessage("assistant", FALLBACK_RESPONSE));
      return;
    }

    const dashboardAnswer = getDashboardAnswer(question, dashboardData);

    if (dashboardAnswer) {
      appendMessage(createMessage("assistant", dashboardAnswer));
      return;
    }

    setIsTyping(true);

    try {
      const response = await sendChatPrompt({
        question,
        dashboardData,
      });

      appendMessage(
        createMessage("assistant", response.answer || FALLBACK_RESPONSE),
      );
    } catch (error) {
      appendMessage(createMessage("assistant", FALLBACK_RESPONSE));
      onNotify?.({
        type: "error",
        title: "Chat unavailable",
        message:
          error instanceof Error ? error.message : "Unable to reach the AI service.",
      });
    } finally {
      setIsTyping(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-[80]">
      {isOpen ? (
        <div className="panel flex h-[min(70vh,640px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-[30px]">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <p className="eyebrow">AI Chatbot</p>
              <h2 className="mt-1 text-xl text-white">Dashboard-only assistant</h2>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={clearChat} className="surface-button text-slate-100">
                Clear
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/15"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                  <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[86%] rounded-[24px] px-4 py-3 text-sm leading-6 ${
                    message.role === "user"
                      ? "bg-aurora-500 text-white"
                      : "border border-white/10 bg-white/5 text-slate-100"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {isTyping ? (
              <div className="flex justify-start">
                <div className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-aurora-500 [animation-delay:-0.2s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-aurora-500 [animation-delay:-0.1s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-aurora-500" />
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <form onSubmit={handleSubmit} className="border-t border-white/10 px-5 py-4">
            <label className="sr-only" htmlFor="dashboard-chat">
              Ask the dashboard assistant
            </label>
            <textarea
              id="dashboard-chat"
              rows="3"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about ISS coordinates, crew, or loaded headlines..."
              className="field min-h-[98px] resize-none"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-400">
                Grounded only in current dashboard data.
              </p>
              <button
                type="submit"
                disabled={isTyping || !draft.trim()}
                className="surface-button-primary disabled:cursor-not-allowed disabled:opacity-60"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setIsOpen((currentValue) => !currentValue)}
        className="surface-button-primary mt-4 flex items-center gap-3 rounded-full px-5 py-4"
      >
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 10h8m-8 4h5m7 3l-2.5-2.5H6a3 3 0 01-3-3V7a3 3 0 013-3h12a3 3 0 013 3v4.5a3 3 0 01-3 3H15.5z"
            />
          </svg>
        </span>
        <span>Ask the dashboard</span>
      </button>
    </div>
  );
}
