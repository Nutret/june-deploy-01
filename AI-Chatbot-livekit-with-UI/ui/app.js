import {
  ACTIVITY_NAMES,
  FEELING_NAMES,
  FIGURE_NAMES,
  createVisi,
  mount,
} from "/static/visi/index.js";
import { initSmokeFooter } from "/static/smoke-footer.js";

const INSTRUCTIONS_TOPIC = "agent-instructions";
const TRANSCRIPTION_TOPIC = "lk.transcription";

const PRESETS = {
  executive:
    "You are an executive briefing partner for Zatics Labs. Speak naturally with contractions, delivering sharp, high-signal insights in concise spoken sentences without filler or lists.",
  casual:
    "You are a warm, witty conversational friend at Zatics Labs. Keep responses natural, relaxed, human, and under 3 short sentences.",
  interview:
    "You are an encouraging yet rigorous interview coach for Zatics Labs. Speak naturally, ask one focused follow-up question at a time, and adapt immediately if interrupted.",
  explainer:
    "You are a master explainer for Zatics Labs who breaks complex technical topics into vivid everyday analogies in a natural spoken voice.",
};

const QUICK_ACCENTS = ["soft-nod", "hard-nod", "tilt", "glance", "shake", "lean-in"];

const els = {
  visiCanvas: document.getElementById("visiCanvas"),
  connectionPill: document.getElementById("connectionPill"),
  connectionLabel: document.getElementById("connectionLabel"),
  stageSubtitle: document.getElementById("stageSubtitle"),
  activityChip: document.getElementById("activityChip"),
  feelingChip: document.getElementById("feelingChip"),
  sessionTimer: document.getElementById("sessionTimer"),
  transcriptText: document.getElementById("transcriptText"),
  chatForm: document.getElementById("chatForm"),
  chatInput: document.getElementById("chatInput"),
  sendBtn: document.getElementById("sendBtn"),
  connectBtn: document.getElementById("connectBtn"),
  connectBtnText: document.getElementById("connectBtnText"),
  muteBtn: document.getElementById("muteBtn"),
  voiceToggle: document.getElementById("voiceToggle"),
  errorBanner: document.getElementById("errorBanner"),

  figureSelect: document.getElementById("figureSelect"),
  feelingGrid: document.getElementById("feelingGrid"),
  activityGrid: document.getElementById("activityGrid"),
  accentGrid: document.getElementById("accentGrid"),
  expressivenessRange: document.getElementById("expressivenessRange"),
  expressivenessValue: document.getElementById("expressivenessValue"),

  promptInput: document.getElementById("promptInput"),
  promptStatusTag: document.getElementById("promptStatusTag"),
  resetPromptBtn: document.getElementById("resetPromptBtn"),
  savePromptBtn: document.getElementById("savePromptBtn"),
  presetButtons: Array.from(document.querySelectorAll("[data-preset]")),

  apiBadge: document.getElementById("apiBadge"),
  apiConfigured: document.getElementById("apiConfigured"),
  apiEngine: document.getElementById("apiEngine"),
  apiModel: document.getElementById("apiModel"),
  apiSession: document.getElementById("apiSession"),
  apiGeminiKey: document.getElementById("apiGeminiKey"),
  geminiKeyForm: document.getElementById("geminiKeyForm"),
  geminiKeyInput: document.getElementById("geminiKeyInput"),
  geminiModelSelect: document.getElementById("geminiModelSelect"),

  toast: document.getElementById("toast"),
  remoteAudioContainer: document.getElementById("remoteAudioContainer"),
};

const visi = createVisi({
  figure: "visitor",
  restingMood: "calm",
  expressiveness: 1,
});

const state = {
  room: null,
  connected: false,
  connecting: false,
  muted: false,
  busy: false,
  history: [],
  defaultInstructions: "",
  timerId: null,
  startedAt: null,
  currentFeeling: "calm",
  remoteAnalysers: new Map(),
  audioRafId: null,
};

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add("hidden"), 2600);
}

function showError(message) {
  if (!message) {
    els.errorBanner.textContent = "";
    els.errorBanner.classList.add("hidden");
    return;
  }
  els.errorBanner.textContent = message;
  els.errorBanner.classList.remove("hidden");
}

function setFeelingUI(feeling) {
  if (!FEELING_NAMES.includes(feeling)) return;
  state.currentFeeling = feeling;
  visi.feel(feeling);
  els.feelingChip.textContent = feeling;
  for (const b of els.feelingGrid.querySelectorAll(".chip-btn")) {
    b.classList.toggle("active", b.dataset.feeling === feeling);
  }
}

function initVisiStage() {
  mount(els.visiCanvas, visi, { framing: "bust" });

  visi.subscribe(() => {
    const next = visi.state;
    els.activityChip.textContent = next.activity;
    for (const btn of els.activityGrid.querySelectorAll(".chip-btn")) {
      btn.classList.toggle("active", btn.dataset.activity === next.activity);
    }
  });
}

function buildFaceControls() {
  for (const fig of FIGURE_NAMES) {
    const opt = document.createElement("option");
    opt.value = fig;
    opt.textContent = fig;
    if (fig === "visitor") opt.selected = true;
    els.figureSelect.appendChild(opt);
  }
  els.figureSelect.addEventListener("change", () => {
    visi.character({ figure: els.figureSelect.value });
  });

  for (const feeling of FEELING_NAMES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip-btn" + (feeling === state.currentFeeling ? " active" : "");
    btn.textContent = feeling;
    btn.dataset.feeling = feeling;
    btn.addEventListener("click", () => setFeelingUI(feeling));
    els.feelingGrid.appendChild(btn);
  }

  for (const activity of ACTIVITY_NAMES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip-btn" + (activity === "idle" ? " active" : "");
    btn.textContent = activity;
    btn.dataset.activity = activity;
    btn.addEventListener("click", () => setVisiActivity(activity));
    els.activityGrid.appendChild(btn);
  }

  for (const accent of QUICK_ACCENTS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip-btn";
    btn.textContent = accent;
    btn.addEventListener("click", () => {
      if (visi.state.activity !== "speaking" && visi.state.activity !== "listening") {
        visi.speak();
      }
      visi.accent(accent);
    });
    els.accentGrid.appendChild(btn);
  }

  els.expressivenessRange.addEventListener("input", () => {
    const val = Number(els.expressivenessRange.value);
    els.expressivenessValue.textContent = val.toFixed(2);
    visi.setExpressiveness(val);
  });
}

function setVisiActivity(activity) {
  switch (activity) {
    case "idle":
      visi.idle();
      break;
    case "listening":
      visi.listen();
      break;
    case "thinking":
      visi.think();
      break;
    case "speaking":
      visi.speak();
      break;
    case "working":
      visi.work();
      break;
  }
}

async function fetchStatus() {
  try {
    const res = await fetch("/api/status");
    const data = await res.json();
    els.apiConfigured.textContent = data.voiceConfigured
      ? "Voice + Chat Ready"
      : data.chatConfigured
        ? "Chat Ready · Voice Needs Keys"
        : "Needs API Keys";
    els.apiEngine.textContent = data.engine || "Zatics Labs Voice Engine";
    els.apiModel.textContent = data.model || "—";
    els.apiGeminiKey.textContent = data.geminiKeyMasked || "Not set";
    if (data.model && els.geminiModelSelect) {
      els.geminiModelSelect.value = data.model;
    }
    els.apiBadge.textContent = data.voiceConfigured ? "Connected" : "Setup Needed";
    els.apiBadge.classList.toggle("warn", !data.voiceConfigured);
  } catch {
    els.apiBadge.textContent = "Error";
    els.apiBadge.classList.add("warn");
  }
}

async function fetchInstructions() {
  try {
    const res = await fetch("/api/instructions");
    const data = await res.json();
    state.defaultInstructions = data.defaultInstructions || "";
    els.promptInput.value = data.instructions || state.defaultInstructions;
  } catch {
    showToast("Failed to load prompt instructions");
  }
}

async function saveInstructions(instructions) {
  const cleaned = instructions.trim();
  if (!cleaned) {
    showToast("Prompt cannot be empty");
    return;
  }
  const res = await fetch("/api/instructions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ instructions: cleaned }),
  });
  const data = await res.json();
  if (!res.ok) {
    showToast(data.error || "Failed to save prompt");
    return;
  }
  els.promptStatusTag.textContent = "Synced";
  if (state.room && state.connected) {
    try {
      await state.room.localParticipant.sendText(cleaned, {
        topic: INSTRUCTIONS_TOPIC,
      });
      els.promptStatusTag.textContent = "Live Synced";
    } catch {
      // Ignore stream error
    }
  }
  showToast("Agent prompt updated");
}

function startTimer() {
  state.startedAt = Date.now();
  clearInterval(state.timerId);
  state.timerId = setInterval(() => {
    const secs = Math.floor((Date.now() - state.startedAt) / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, "0");
    const ss = String(secs % 60).padStart(2, "0");
    els.sessionTimer.textContent = `${mm}:${ss}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(state.timerId);
  state.timerId = null;
  els.sessionTimer.textContent = "00:00";
}

function updateConnectionUI(connected, roomName = null) {
  state.connected = connected;
  els.connectionPill.classList.toggle("live", connected);
  els.connectionLabel.textContent = connected ? `Live · ${roomName}` : "Standby";
  els.apiSession.textContent = connected && roomName ? roomName : "Standby";
  els.connectBtn.classList.toggle("active-session", connected);
  els.connectBtnText.textContent = connected ? "End Voice Session" : "Start Live Voice";
  els.muteBtn.classList.toggle("hidden", !connected);
  if (!connected) {
    state.muted = false;
    els.muteBtn.textContent = "Mute Mic";
  }
}

function attachAudioAnalyser(track) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  const stream = new MediaStream([track.mediaStreamTrack]);
  const ctx = new AudioCtx();
  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  source.connect(analyser);
  const data = new Uint8Array(analyser.frequencyBinCount);
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return {
    sample() {
      analyser.getByteFrequencyData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) sum += data[i];
      return Math.min(1, sum / (data.length * 85));
    },
    destroy() {
      ctx.close().catch(() => {});
    },
  };
}

function startAudioLoop() {
  cancelAnimationFrame(state.audioRafId);
  const tick = () => {
    let maxAgentLevel = 0;
    for (const item of state.remoteAnalysers.values()) {
      maxAgentLevel = Math.max(maxAgentLevel, item.sample());
    }
    if (state.connected) {
      if (maxAgentLevel > 0.03) {
        visi.speak();
        visi.voice(maxAgentLevel);
      } else if (visi.state.activity === "speaking") {
        visi.voice(null);
        visi.listen();
      }
    }
    state.audioRafId = requestAnimationFrame(tick);
  };
  state.audioRafId = requestAnimationFrame(tick);
}

async function connectVoiceSession() {
  if (state.connecting) return;
  if (state.connected && state.room) {
    await state.room.disconnect();
    return;
  }

  if (!window.LivekitClient) {
    showError("Voice client failed to load.");
    return;
  }

  showError("");
  state.connecting = true;
  els.connectBtnText.textContent = "Connecting...";
  visi.think();

  try {
    const res = await fetch("/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instructions: els.promptInput.value.trim(),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Unable to start voice session");
    }

    const { Room, RoomEvent } = window.LivekitClient;
    const room = new Room({ adaptiveStream: true, dynacast: true });
    state.room = room;

    room.on(RoomEvent.TrackSubscribed, (track, _pub, participant) => {
      if (track.kind !== "audio") return;
      const el = track.attach();
      el.autoplay = true;
      el.playsInline = true;
      el.muted = els.voiceToggle.value === "off";
      els.remoteAudioContainer.appendChild(el);
      el.play().catch((err) => {
        console.warn("Audio playback blocked:", err);
        showError("Browser blocked audio playback—click anywhere on the page to unmute.");
      });
      const analyser = attachAudioAnalyser(track);
      if (analyser) {
        state.remoteAnalysers.set(participant.sid, analyser);
      }
    });

    room.on(RoomEvent.TrackUnsubscribed, (track, _pub, participant) => {
      track.detach().forEach((el) => el.remove());
      const analyser = state.remoteAnalysers.get(participant.sid);
      if (analyser) {
        analyser.destroy();
        state.remoteAnalysers.delete(participant.sid);
      }
    });

    room.on(RoomEvent.Disconnected, () => {
      for (const a of state.remoteAnalysers.values()) a.destroy();
      state.remoteAnalysers.clear();
      cancelAnimationFrame(state.audioRafId);
      stopTimer();
      updateConnectionUI(false);
      visi.voice(null);
      visi.idle();
      els.stageSubtitle.textContent = "Session ended · Ready to reconnect";
    });

    if (typeof room.registerTextStreamHandler === "function") {
      room.registerTextStreamHandler(TRANSCRIPTION_TOPIC, async (reader, info) => {
        const text = await reader.readAll();
        if (text && text.trim()) {
          const speaker = info?.identity?.startsWith("user-") ? "You" : "Agent";
          els.transcriptText.textContent = `${speaker}: ${text.trim()}`;
        }
      });
    }

    await room.connect(data.serverUrl, data.participantToken);
    if (typeof room.startAudio === "function") {
      await room.startAudio().catch(() => {});
    }
    await room.localParticipant.setMicrophoneEnabled(true, {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    });

    startTimer();
    startAudioLoop();
    updateConnectionUI(true, data.roomName);
    setFeelingUI("warm");
    visi.listen();
    els.stageSubtitle.textContent = "Connected · Speak naturally (interrupt anytime)";
    els.transcriptText.textContent = "Listening...";
  } catch (err) {
    setFeelingUI("unsure");
    visi.idle();
    showError(err instanceof Error ? err.message : String(err));
    updateConnectionUI(false);
  } finally {
    state.connecting = false;
  }
}

async function sendTextChat(userText) {
  const text = userText.trim();
  if (!text || state.busy) return;

  state.busy = true;
  showError("");
  els.transcriptText.textContent = `You: ${text}`;
  visi.think();

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        history: state.history,
        instructions: els.promptInput.value.trim(),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Agent request failed");
    }

    state.history.push({ role: "user", text });
    state.history.push({ role: "model", text: data.reply });
    if (state.history.length > 24) {
      state.history = state.history.slice(-24);
    }

    if (data.feeling) {
      setFeelingUI(data.feeling);
    }
    els.transcriptText.textContent = `You: ${text}\nAgent: ${data.reply}`;
    visi.idle();
    if (data.gesture) {
      visi.accent(data.gesture);
    }
  } catch (err) {
    setFeelingUI("unsure");
    visi.idle();
    showError(err instanceof Error ? err.message : String(err));
  } finally {
    state.busy = false;
  }
}

els.connectBtn.addEventListener("click", connectVoiceSession);

els.muteBtn.addEventListener("click", async () => {
  if (!state.room || !state.connected) return;
  state.muted = !state.muted;
  await state.room.localParticipant.setMicrophoneEnabled(!state.muted);
  els.muteBtn.textContent = state.muted ? "Unmute Mic" : "Mute Mic";
  showToast(state.muted ? "Microphone muted" : "Microphone active");
});

els.voiceToggle.addEventListener("change", () => {
  const muted = els.voiceToggle.value === "off";
  for (const audio of els.remoteAudioContainer.querySelectorAll("audio")) {
    audio.muted = muted;
  }
});

els.chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = els.chatInput.value;
  if (!value.trim()) return;
  els.chatInput.value = "";
  sendTextChat(value);
});

els.savePromptBtn.addEventListener("click", () => {
  saveInstructions(els.promptInput.value);
});

els.geminiKeyForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const apiKey = els.geminiKeyInput.value.trim();
  const model = els.geminiModelSelect.value;
  if (!apiKey) {
    showToast("Enter a Gemini API key");
    return;
  }
  try {
    const res = await fetch("/api/gemini-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey, model }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to save Gemini API key");
    }
    els.geminiKeyInput.value = "";
    els.apiGeminiKey.textContent = data.geminiKeyMasked;
    els.apiModel.textContent = data.model;
    showToast("Gemini API key updated");
    fetchStatus();
  } catch (err) {
    showToast(err instanceof Error ? err.message : "Failed to save key");
  }
});

els.resetPromptBtn.addEventListener("click", () => {
  els.promptInput.value = state.defaultInstructions;
  saveInstructions(state.defaultInstructions);
});

for (const btn of els.presetButtons) {
  btn.addEventListener("click", () => {
    const key = btn.dataset.preset;
    if (PRESETS[key]) {
      els.promptInput.value = PRESETS[key];
      saveInstructions(PRESETS[key]);
    }
  });
}

initVisiStage();
buildFaceControls();
initFilterPills();
initSmokeFooter();
fetchStatus();
fetchInstructions();

function initFilterPills() {
  const pills = Array.from(document.querySelectorAll("#panelFilterBar .filter-pill"));
  const panels = Array.from(document.querySelectorAll("#sidebarPanels [data-panel]"));
  for (const pill of pills) {
    pill.addEventListener("click", () => {
      const target = pill.dataset.filter || "all";
      for (const p of pills) {
        p.classList.toggle("active", p === pill);
      }
      for (const panel of panels) {
        const show = target === "all" || panel.dataset.panel === target;
        panel.classList.toggle("hidden", !show);
      }
    });
  }
}
