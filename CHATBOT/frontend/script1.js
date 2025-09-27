// app.js
const API_URL = "/chat"; // change if your backend endpoint is different
const chatArea = document.getElementById("chatArea");
const composer = document.getElementById("composer");
const input = document.getElementById("inputMsg");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");

function formatTime(date = new Date()){
  return date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

function appendMessage({text, who = "bot", time = new Date()}) {
  const wrapper = document.createElement("div");
  wrapper.className = msg $ {who};
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.innerHTML = text.replace(/\n/g, "<br/>");
  wrapper.appendChild(bubble);

  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = formatTime(new Date(time));
  wrapper.appendChild(meta);

  chatArea.appendChild(wrapper);
  chatArea.scrollTop = chatArea.scrollHeight - chatArea.clientHeight;
}

function showTyping() {
  const id = "typing-indicator";
  if (document.getElementById(id)) return;
  const el = document.createElement("div");
  el.id = id;
  el.className = "msg bot";
  el.innerHTML = <div class="bubble">Typing<span class="dots">...</span></div>;
  chatArea.appendChild(el);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function hideTyping() {
  const el = document.getElementById("typing-indicator");
  if (el) el.remove();
}

composer.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  appendMessage({text, who: "user"});
  input.value = "";
  sendBtn.disabled = true;
  showTyping();

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({message: text})
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || "Server error");
    }

    const data = await res.json();
    // Expecting { reply: "..." } as in backend example
    const reply = (data.reply || data.answer || "Sorry, no response.");
    hideTyping();
    appendMessage({text: reply, who: "bot"});
  } catch (err) {
    hideTyping();
    appendMessage({text: "Error: " + err.message, who: "bot"});
    console.error(err);
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
});

// send on Enter (Shift+Enter for newline handled by form)
input.addEventListener("keydown", (e)=>{
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    composer.requestSubmit();
  }
});

// clear chat
clearBtn.addEventListener("click", ()=>{
  chatArea.innerHTML = "";
  input.focus();
});

// sample welcome message
appendMessage({text: "Hi! I'm UPSC Assistant — ask about exam pattern, syllabus, eligibility, important dates or previous papers.", who: "bot"});
