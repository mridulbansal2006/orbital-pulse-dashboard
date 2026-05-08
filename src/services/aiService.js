import { requestJson } from "./request";

export function sendChatPrompt({ question, dashboardData }) {
  return requestJson("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question,
      dashboardData,
    }),
  });
}
