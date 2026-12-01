export type ChatItem =
  | { id: string; from: "them" | "me"; kind: "text"; text: string }
  | { id: string; from: "me"; kind: "reach" }
  | { id: string; from: "me"; kind: "buttons"; text: string };

export const chat: ChatItem[] = [
  { id: "1", from: "them", kind: "text", text: "hey Varun 👋" },
  { id: "2", from: "me", kind: "text", text: "hey! 🙏" },
  { id: "3", from: "them", kind: "text", text: "what do you do?" },
  { id: "4", from: "me", kind: "text", text: "frontend dev. React, Next.js, TypeScript." },
  { id: "5", from: "them", kind: "text", text: "working on anything now?" },
  { id: "6", from: "me", kind: "text", text: "an e-learning platform at AAFT Online." },
  { id: "7", from: "them", kind: "text", text: "open to new stuff?" },
  { id: "8", from: "me", kind: "text", text: "always, for good work 🎯" },
  { id: "9", from: "them", kind: "text", text: "how do I reach you?" },
  { id: "10", from: "me", kind: "reach" },
  { id: "11", from: "me", kind: "buttons", text: "or find me here 👋" },
];
