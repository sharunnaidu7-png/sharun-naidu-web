(() => {
  "use strict";

  // This file is reusable: add one script tag to any page on an allowed website.
  // The main portfolio already has its own widget markup, so do not create a duplicate.
  if (window.__SHARUN_CHATBOT_LOADED__) return;
  if (document.getElementById("chat-launcher") || document.getElementById("chat-panel")) return;
  window.__SHARUN_CHATBOT_LOADED__ = true;

  const scriptTag = document.currentScript;
  const API_BASE = (scriptTag && scriptTag.dataset.apiBase)
    || "https://sharun-portfolio-chatbot.sharunnaidu7.workers.dev";

  const host = document.createElement("div");
  host.id = "sharun-chatbot-embed";
  document.body.appendChild(host);
  const root = host.attachShadow({ mode: "open" });

  root.innerHTML = `
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; }
      .widget {
        position: fixed; right: 22px; bottom: 22px; z-index: 2147483000;
        display: flex; flex-direction: column; align-items: flex-end;
        gap: 12px; font-family: Inter, system-ui, -apple-system, sans-serif;
        color: #202b27; pointer-events: none;
      }
      button, input { font: inherit; }
      button { cursor: pointer; }
      .launcher {
        pointer-events: auto; display: inline-flex; align-items: center; gap: 9px;
        min-height: 54px; padding: 0 19px; border: 0; border-radius: 999px;
        background: #202b27; color: #fff; font-size: 14px; font-weight: 700;
        box-shadow: 0 8px 28px #1e262344;
      }
      .launcher:hover { transform: translateY(-2px); background: #36443f; }
      .spark { display: grid; place-items: center; width: 25px; height: 25px;
        border-radius: 50%; background: #d7ed78; color: #202b27; font-size: 17px; }
      .panel {
        pointer-events: auto; display: flex; flex-direction: column; overflow: hidden;
        width: min(380px, calc(100vw - 28px)); height: min(570px, calc(100dvh - 112px));
        min-height: 360px; border: 1px solid #d9ded5; border-radius: 18px;
        background: #fff; box-shadow: 0 20px 70px #1e262344;
      }
      .panel[hidden] { display: none !important; }
      .header { display: flex; align-items: center; justify-content: space-between;
        padding: 17px 18px; background: #e8ebe2; border-bottom: 1px solid #d9ded5; }
      .heading { display: grid; grid-template-columns: 10px 1fr; column-gap: 9px; align-items: center; }
      .heading strong { font-size: 13px; font-weight: 750; }
      .heading small { grid-column: 2; margin-top: 3px; color: #69716c; font-size: 11px; }
      .dot { width: 8px; height: 8px; border-radius: 50%; background: #8fa73b; }
      .close { width: 32px; height: 32px; border: 0; border-radius: 50%;
        background: transparent; color: #202b27; font-size: 25px; }
      .messages { flex: 1; min-height: 0; display: flex; flex-direction: column;
        gap: 10px; padding: 17px; overflow-y: auto; background: #fbfaf6; }
      .bubble { max-width: 88%; padding: 11px 13px; border-radius: 13px;
        font-size: 12.5px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; }
      .assistant { align-self: flex-start; background: #eef0e8; border-bottom-left-radius: 4px; }
      .user { align-self: flex-end; background: #202b27; color: #fff; border-bottom-right-radius: 4px; }
      .pending { opacity: .65; font-style: italic; }
      .suggestions { display: flex; flex-wrap: wrap; gap: 7px; padding: 0 14px 12px; background: #fbfaf6; }
      .suggestions[hidden] { display: none; }
      .suggestions button { padding: 7px 10px; border: 1px solid #d9ded5;
        border-radius: 999px; background: #fff; color: #46534d; font-size: 11px; font-weight: 650; }
      .form { display: flex; gap: 8px; padding: 12px; border-top: 1px solid #d9ded5; background: #fff; }
      .form input { min-width: 0; flex: 1; padding: 11px 13px; border: 1px solid #d9ded5;
        border-radius: 999px; background: #fbfaf6; color: #202b27; font-size: 13px; outline: none; }
      .form input:focus { border-color: #82936a; box-shadow: 0 0 0 3px #82936a22; }
      .send { width: 40px; height: 40px; border: 0; border-radius: 50%;
        background: #202b27; color: #fff; font-size: 20px; }
      .send:disabled { opacity: .5; cursor: wait; }
      .footnote { margin: 0; padding: 0 14px 12px; background: #fff;
        color: #69716c; font-size: 9.5px; line-height: 1.4; }
      @media (max-width: 620px) {
        .widget { right: 14px; bottom: 14px; }
        .launcher { min-height: 50px; padding: 0 16px; }
        .panel { width: min(380px, calc(100vw - 28px)); height: min(600px, calc(100dvh - 96px)); }
      }
      @media (prefers-reduced-motion: reduce) { .launcher { transition: none; } }
    </style>
    <div class="widget">
      <section class="panel" id="panel" role="dialog" aria-label="Sharun's AI portfolio assistant" aria-modal="false" hidden>
        <header class="header">
          <div class="heading"><span class="dot" aria-hidden="true"></span><strong>Sharun's AI assistant</strong><small>Ask about websites, services &amp; projects</small></div>
          <button class="close" id="close" type="button" aria-label="Close chat">×</button>
        </header>
        <div class="messages" id="messages" aria-live="polite">
          <div class="bubble assistant">Hi! I'm Sharun's portfolio assistant. What would you like to know about his services or work?</div>
        </div>
        <div class="suggestions" id="suggestions">
          <button type="button" data-prompt="What website services does Sharun offer?">Services</button>
          <button type="button" data-prompt="How does the website project process work?">Process</button>
          <button type="button" data-prompt="Show me the portfolio projects.">Projects</button>
        </div>
        <form class="form" id="form">
          <input id="input" name="message" maxlength="1200" placeholder="Ask a question…" autocomplete="off" aria-label="Your message" required>
          <button class="send" id="send" type="submit" aria-label="Send message">↑</button>
        </form>
        <p class="footnote">AI-generated answers can be inaccurate. No chat history is saved by this website.</p>
      </section>
      <button class="launcher" id="launcher" type="button" aria-expanded="false">
        <span class="spark" aria-hidden="true">✦</span><span>Ask me</span>
      </button>
    </div>
  `;

  const $ = (selector) => root.querySelector(selector);
  const launcher = $("#launcher");
  const panel = $("#panel");
  const close = $("#close");
  const form = $("#form");
  const input = $("#input");
  const send = $("#send");
  const messagesEl = $("#messages");
  const suggestions = $("#suggestions");
  let history = [];
  let busy = false;

  function toggle(open) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
  }

  function addBubble(message, role, extraClass = "") {
    const bubble = document.createElement("div");
    bubble.className = `bubble ${role === "user" ? "user" : "assistant"} ${extraClass}`.trim();
    bubble.textContent = message;
    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return bubble;
  }

  async function sendMessage(raw) {
    const message = raw.trim();
    if (!message || busy) return;
    busy = true;
    send.disabled = true;
    input.disabled = true;
    suggestions.hidden = true;
    addBubble(message, "user");
    history.push({ role: "user", content: message });
    const pending = addBubble("Thinking…", "assistant", "pending");

    try {
      const response = await fetch(`${API_BASE.replace(/\/$/, "")}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12) })
      });
      const data = await response.json();
      pending.remove();
      if (!response.ok || typeof data.reply !== "string") {
        throw new Error(data.error || "The assistant is temporarily unavailable. Please try again.");
      }
      history.push({ role: "assistant", content: data.reply });
      if (history.length > 12) history = history.slice(-12);
      addBubble(data.reply, "assistant");
    } catch (error) {
      history.pop();
      pending.remove();
      addBubble(error instanceof TypeError
        ? "I couldn't connect to the assistant. Please try again, or email sharunnaidu7@gmail.com."
        : (error.message || "The assistant is temporarily unavailable. Please try again."),
        "assistant");
    } finally {
      busy = false;
      send.disabled = false;
      input.disabled = false;
      input.focus();
    }
  }

  launcher.addEventListener("click", () => toggle(panel.hidden));
  close.addEventListener("click", () => toggle(false));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = input.value;
    input.value = "";
    sendMessage(value);
  });
  suggestions.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-prompt]");
    if (button) sendMessage(button.dataset.prompt);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) toggle(false);
  });
})();