import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bot,
  ChevronDown,
  ExternalLink,
  LoaderCircle,
  MessageCircle,
  Mic,
  Plus,
  Send,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  API_BASE_URL,
  createAssistantConversation,
  createVoiceSession,
  deleteAssistantConversation,
  getAssistantConversation,
  getAssistantConversations,
  getAssistantStatus,
  sendAssistantMessage,
} from "../services/api";
import "./AgriAIAssistant.css";

const COPY = {
  en: {
    title: "AgriAI",
    subtitle: "Your farming assistant",
    open: "Open AgriAI assistant",
    close: "Close assistant",
    newChat: "New chat",
    history: "Recent conversations",
    placeholder: "Ask about crops, yield, markets...",
    send: "Send message",
    consent:
      "I consent to send this conversation and selected farm details to Gemini, and use my shared location for requested weather or nearby-market tools.",
    consentRequired: "Give consent before sending a message or starting voice.",
    unavailable: "AgriAI is not enabled for this deployment.",
    loadError: "Could not load AgriAI. Please try again.",
    greeting: "Hello! I'm AgriAI.",
    greetingPrompt: "How can I help you today?",
    assistantError: "AgriAI could not answer. Your message was not saved.",
    voice: "Start voice conversation",
    stopVoice: "Stop voice conversation",
    voiceUnavailable: "Voice is not enabled.",
    voiceStarting: "Connecting to voice assistant...",
    voiceLive: "Listening. Speak naturally.",
    voiceError: "Voice could not start. Check microphone permission and try again.",
    transcript: "Live voice transcript (not saved)",
    sources: "Sources",
    limitations: "Important notes",
    data: "Data used",
    asOf: "Data date",
    goTo: "Open",
    delete: "Delete conversation",
    you: "You",
    assistant: "AgriAI",
  },
  kn: {
    title: "AgriAI",
    subtitle: "ನಿಮ್ಮ ಕೃಷಿ ಸಹಾಯಕ",
    open: "AgriAI ಸಹಾಯಕ ತೆರೆಯಿರಿ",
    close: "ಸಹಾಯಕ ಮುಚ್ಚಿ",
    newChat: "ಹೊಸ ಸಂಭಾಷಣೆ",
    history: "ಇತ್ತೀಚಿನ ಸಂಭಾಷಣೆಗಳು",
    placeholder: "ಬೆಳೆ, ಇಳುವರಿ, ಮಾರುಕಟ್ಟೆ ಬಗ್ಗೆ ಕೇಳಿ...",
    send: "ಸಂದೇಶ ಕಳುಹಿಸಿ",
    consent:
      "ಈ ಸಂಭಾಷಣೆ ಮತ್ತು ಆಯ್ದ ಕೃಷಿ ವಿವರಗಳನ್ನು Geminiಗೆ ಕಳುಹಿಸಲು ಹಾಗೂ ಕೇಳಿದ ಹವಾಮಾನ/ಹತ್ತಿರದ ಮಾರುಕಟ್ಟೆ ಸೇವೆಗಳಿಗೆ ಹಂಚಿದ ಸ್ಥಳವನ್ನು ಬಳಸಲು ಒಪ್ಪುತ್ತೇನೆ.",
    consentRequired: "ಸಂದೇಶ ಕಳುಹಿಸಲು ಅಥವಾ ಧ್ವನಿ ಆರಂಭಿಸಲು ಮೊದಲು ಒಪ್ಪಿಗೆ ನೀಡಿ.",
    unavailable: "ಈ ವ್ಯವಸ್ಥೆಯಲ್ಲಿ AgriAI ಸಕ್ರಿಯವಾಗಿಲ್ಲ.",
    loadError: "AgriAI ತೆರೆಯಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    greeting: "ನಮಸ್ಕಾರ! ನಾನು AgriAI.",
    greetingPrompt: "ಇಂದು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
    assistantError: "AgriAI ಉತ್ತರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ನಿಮ್ಮ ಸಂದೇಶ ಉಳಿಸಲಾಗಿಲ್ಲ.",
    voice: "ಧ್ವನಿ ಸಂಭಾಷಣೆ ಪ್ರಾರಂಭಿಸಿ",
    stopVoice: "ಧ್ವನಿ ಸಂಭಾಷಣೆ ನಿಲ್ಲಿಸಿ",
    voiceUnavailable: "ಧ್ವನಿ ಸೌಲಭ್ಯ ಸಕ್ರಿಯವಾಗಿಲ್ಲ.",
    voiceStarting: "ಧ್ವನಿ ಸಹಾಯಕ ಸಂಪರ್ಕಗೊಳ್ಳುತ್ತಿದೆ...",
    voiceLive: "ಕೇಳುತ್ತಿದ್ದೇನೆ. ಸಹಜವಾಗಿ ಮಾತನಾಡಿ.",
    voiceError: "ಧ್ವನಿ ಆರಂಭಿಸಲಾಗಲಿಲ್ಲ. ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ಪರಿಶೀಲಿಸಿ.",
    transcript: "ನೇರ ಧ್ವನಿ ಪಠ್ಯ (ಉಳಿಸಲಾಗುವುದಿಲ್ಲ)",
    sources: "ಮೂಲಗಳು",
    limitations: "ಮುಖ್ಯ ಸೂಚನೆಗಳು",
    data: "ಬಳಸಿದ ದತ್ತಾಂಶ",
    asOf: "ದತ್ತಾಂಶದ ದಿನಾಂಕ",
    goTo: "ತೆರೆಯಿರಿ",
    delete: "ಸಂಭಾಷಣೆ ಅಳಿಸಿ",
    you: "ನೀವು",
    assistant: "AgriAI",
  },
  hi: {
    title: "AgriAI",
    subtitle: "आपका कृषि सहायक",
    open: "AgriAI सहायक खोलें",
    close: "सहायक बंद करें",
    newChat: "नई बातचीत",
    history: "हाल की बातचीत",
    placeholder: "फसल, उपज, मंडी के बारे में पूछें...",
    send: "संदेश भेजें",
    consent:
      "मैं इस बातचीत और चुने गए खेत के विवरण Gemini को भेजने तथा अनुरोधित मौसम या नज़दीकी मंडी सुविधाओं के लिए साझा की गई लोकेशन इस्तेमाल करने की सहमति देता/देती हूँ।",
    consentRequired: "संदेश भेजने या आवाज़ शुरू करने से पहले सहमति दें।",
    unavailable: "इस डिप्लॉयमेंट में AgriAI सक्षम नहीं है।",
    loadError: "AgriAI लोड नहीं हो सका। कृपया फिर कोशिश करें।",
    greeting: "नमस्ते! मैं AgriAI हूँ।",
    greetingPrompt: "आज मैं आपकी कैसे मदद कर सकता/सकती हूँ?",
    assistantError: "AgriAI जवाब नहीं दे सका। आपका संदेश सेव नहीं हुआ।",
    voice: "आवाज़ में बातचीत शुरू करें",
    stopVoice: "आवाज़ में बातचीत रोकें",
    voiceUnavailable: "आवाज़ सुविधा सक्षम नहीं है।",
    voiceStarting: "आवाज़ सहायक से कनेक्ट हो रहा है...",
    voiceLive: "सुन रहा हूँ। सहज रूप से बोलें।",
    voiceError: "आवाज़ शुरू नहीं हो सकी। माइक्रोफ़ोन अनुमति जाँचें।",
    transcript: "लाइव वॉइस ट्रांसक्रिप्ट (सेव नहीं होता)",
    sources: "स्रोत",
    limitations: "महत्वपूर्ण जानकारी",
    data: "इस्तेमाल किया गया डेटा",
    asOf: "डेटा की तारीख",
    goTo: "खोलें",
    delete: "बातचीत हटाएँ",
    you: "आप",
    assistant: "AgriAI",
  },
};

function resampleTo16k(samples, sampleRate) {
  const outputLength = Math.floor((samples.length * 16000) / sampleRate);
  const output = new ArrayBuffer(outputLength * 2);
  const view = new DataView(output);
  for (let index = 0; index < outputLength; index += 1) {
    const position = (index * sampleRate) / 16000;
    const before = Math.floor(position);
    const after = Math.min(before + 1, samples.length - 1);
    const fraction = position - before;
    const sample =
      samples[before] * (1 - fraction) + samples[after] * fraction;
    const value = Math.max(-1, Math.min(1, sample));
    view.setInt16(
      index * 2,
      value < 0 ? value * 0x8000 : value * 0x7fff,
      true
    );
  }
  return output;
}

function parseError(error, fallback) {
  if (
    error instanceof TypeError &&
    /^(failed to fetch|load failed|networkerror when attempting to fetch resource\.?)$/i.test(
      error.message
    )
  ) {
    return fallback;
  }
  return error instanceof Error && error.message ? error.message : fallback;
}

function safeHttpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function AgriAIAssistant({
  language = "en",
  location,
  activePage,
  selection,
  onNavigate,
}) {
  const text = COPY[language] || COPY.en;
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [conversationId, setConversationId] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [voiceState, setVoiceState] = useState("idle");
  const [voiceTranscript, setVoiceTranscript] = useState([]);
  const messagesRef = useRef(null);
  const socketRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const processorRef = useRef(null);
  const sourceRef = useRef(null);
  const muteRef = useRef(null);
  const nextAudioTimeRef = useRef(0);
  const voiceStartingRef = useRef(false);

  function getFarmContext() {
    const area = Number(selection?.area);
    const pageAliases = {
      calendar: "farmer-tools",
      "government-schemes": "farmer-tools",
      "user-profile": "settings",
    };
    return {
      current_page: pageAliases[activePage] || activePage,
      district: selection?.district || undefined,
      crop: selection?.crop || undefined,
      season: selection?.season || undefined,
      area_acres: Number.isFinite(area) && area > 0 ? area : undefined,
      market: selection?.market || undefined,
    };
  }

  const refreshConversations = useCallback(async () => {
    const result = await getAssistantConversations();
    setConversations(result);
    return result;
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    getAssistantStatus(language)
      .then(async (assistantStatus) => {
        if (!active) return;
        setStatus(assistantStatus);
        if (!assistantStatus.enabled) {
          setConversations([]);
          return;
        }
        try {
          const assistantConversations = await getAssistantConversations();
          if (active) setConversations(assistantConversations);
        } catch (conversationsError) {
          if (active) {
            setError(parseError(conversationsError, text.loadError));
          }
        }
      })
      .catch((statusError) => {
        if (active) setError(parseError(statusError, text.loadError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, language, text.loadError]);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const closeVoiceResources = useCallback(() => {
    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    sourceRef.current?.disconnect();
    sourceRef.current = null;
    muteRef.current?.disconnect();
    muteRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (audioContextRef.current) {
      void audioContextRef.current.close();
      audioContextRef.current = null;
    }
    voiceStartingRef.current = false;
    setVoiceState("idle");
  }, []);

  const stopVoice = useCallback(() => {
    const socket = socketRef.current;
    socketRef.current = null;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: "close" }));
    }
    if (socket && socket.readyState < WebSocket.CLOSING) {
      socket.close();
    }
    closeVoiceResources();
  }, [closeVoiceResources]);

  function closeAssistant() {
    stopVoice();
    setIsOpen(false);
  }

  useEffect(() => () => {
    const socket = socketRef.current;
    socketRef.current = null;
    if (socket && socket.readyState < WebSocket.CLOSING) socket.close();
    closeVoiceResources();
  }, [closeVoiceResources]);

  function startMicrophone() {
    const context = audioContextRef.current;
    const socket = socketRef.current;
    if (!context || !socket || socket.readyState !== WebSocket.OPEN) return;
    const stream = streamRef.current;
    if (!stream) return;
    const source = context.createMediaStreamSource(stream);
    const processor = context.createScriptProcessor(4096, 1, 1);
    const mute = context.createGain();
    mute.gain.value = 0;
    processor.onaudioprocess = (event) => {
      if (socket.readyState !== WebSocket.OPEN || socket.bufferedAmount > 1_000_000) {
        return;
      }
      const channel = event.inputBuffer.getChannelData(0);
      const pcm = resampleTo16k(channel, context.sampleRate);
      socket.send(pcm);
    };
    source.connect(processor);
    processor.connect(mute);
    mute.connect(context.destination);
    sourceRef.current = source;
    processorRef.current = processor;
    muteRef.current = mute;
  }

  function playAudio(encodedAudio, mimeType) {
    const context = audioContextRef.current;
    if (!context) return;
    const binary = atob(encodedAudio);
    const samples = new Int16Array(binary.length / 2);
    for (let index = 0; index < samples.length; index += 1) {
      const low = binary.charCodeAt(index * 2);
      const high = binary.charCodeAt(index * 2 + 1);
      samples[index] = (high << 8) | low;
    }
    const rate = Number(mimeType.match(/rate=(\d+)/)?.[1]) || 24000;
    const buffer = context.createBuffer(1, samples.length, rate);
    const output = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) {
      output[index] = samples[index] / 32768;
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    const startAt = Math.max(context.currentTime, nextAudioTimeRef.current);
    source.start(startAt);
    nextAudioTimeRef.current = startAt + buffer.duration;
  }

  async function startVoice() {
    if (voiceStartingRef.current || voiceState !== "idle") return;
    if (!consent) {
      setError(text.consentRequired);
      return;
    }
    if (!status?.voice_available) {
      setError(text.voiceUnavailable);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
      setError(text.voiceError);
      return;
    }

    voiceStartingRef.current = true;
    setError("");
    setVoiceTranscript([]);
    setVoiceState("connecting");
    try {
      await createVoiceSession();
      const context = new AudioContext({ sampleRate: 16000 });
      audioContextRef.current = context;
      await context.resume();
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      const socketUrl = new URL(
        `${API_BASE_URL}/ai-assistant/voice/live`,
        window.location.origin
      );
      socketUrl.protocol = socketUrl.protocol === "https:" ? "wss:" : "ws:";
      const socket = new WebSocket(socketUrl);
      socketRef.current = socket;
      socket.onopen = () => {
        socket.send(
          JSON.stringify({
            access_token: localStorage.getItem("crop_prediction_token"),
            language,
            external_processing_consent: consent,
            farm_context: getFarmContext(),
            ...(location
              ? {
                latitude: location.latitude,
                longitude: location.longitude,
              }
              : {}),
          })
        );
      };
      socket.onmessage = (event) => {
        let payload;
        try {
          payload = JSON.parse(event.data);
        } catch {
          setError(text.voiceError);
          stopVoice();
          return;
        }
        if (payload.type === "ready") {
          voiceStartingRef.current = false;
          setVoiceState("live");
          startMicrophone();
        } else if (payload.type === "transcript") {
          setVoiceTranscript((items) => [
            ...items,
            { speaker: payload.speaker, text: payload.text },
          ]);
        } else if (payload.type === "audio") {
          playAudio(payload.data, payload.mime_type || "");
        } else if (payload.type === "error") {
          setError(payload.message || text.voiceError);
          stopVoice();
        }
      };
      socket.onerror = () => {
        setError(text.voiceError);
        stopVoice();
      };
      socket.onclose = (event) => {
        if (socketRef.current === socket) {
          socketRef.current = null;
          closeVoiceResources();
          if (event.code !== 1000 && event.code !== 1001) {
            setError(event.reason || text.voiceError);
          }
        }
      };
    } catch (voiceError) {
      closeVoiceResources();
      setError(parseError(voiceError, text.voiceError));
    }
  }

  function startNewConversation() {
    setError("");
    setMessages([]);
    setConversationId("");
    setInput("");
  }

  async function openConversation(id) {
    setLoading(true);
    setError("");
    try {
      const conversation = await getAssistantConversation(id);
      setConversationId(conversation.conversation_id);
      setMessages(conversation.messages || []);
    } catch (loadError) {
      setError(parseError(loadError, text.loadError));
    } finally {
      setLoading(false);
    }
  }

  async function removeConversation(event, id) {
    event.stopPropagation();
    try {
      await deleteAssistantConversation(id);
      setConversations((items) =>
        items.filter((conversation) => conversation.conversation_id !== id)
      );
      if (conversationId === id) {
        setConversationId("");
        setMessages([]);
      }
    } catch (deleteError) {
      setError(parseError(deleteError, text.loadError));
    }
  }

  async function sendMessage(value = input) {
    const message = value.trim();
    if (!message || sending) return;
    if (!consent) {
      setError(text.consentRequired);
      return;
    }
    if (!status?.enabled) {
      setError(text.unavailable);
      return;
    }

    setSending(true);
    setError("");
    try {
      let activeId = conversationId;
      if (!activeId) {
        const conversation = await createAssistantConversation(language);
        activeId = conversation.conversation_id;
        setConversationId(activeId);
      }
      const result = await sendAssistantMessage({
        message,
        conversation_id: activeId,
        language,
        external_processing_consent: consent,
        farm_context: getFarmContext(),
        ...(location
          ? {
            latitude: location.latitude,
            longitude: location.longitude,
          }
          : {}),
      });
      setMessages((items) => [
        ...items,
        {
          role: "user",
          content: message,
          created_at: new Date().toISOString(),
        },
        {
          role: "assistant",
          ...result,
          content: result.answer,
          created_at: new Date().toISOString(),
        },
      ]);
      setInput("");
      await refreshConversations();
    } catch (sendError) {
      setError(parseError(sendError, text.assistantError));
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    void sendMessage();
  }

  function openNavigation(link) {
    if (!link?.href) return;
    const pageId = link.href.replace(/^#/, "");
    onNavigate?.(pageId);
    closeAssistant();
  }

  return (
    <div className="agri-ai-widget">
      {isOpen && (
        <section
          className="agri-ai-panel"
          aria-label={text.title}
          aria-live="polite"
        >
          <header className="agri-ai-header">
            <div className="agri-ai-brand">
              <span className="agri-ai-brand-icon" aria-hidden="true">
                <Bot size={15} />
              </span>
              <span>
                <strong>{text.title}</strong>
                <small>{text.subtitle}</small>
              </span>
            </div>
            <div className="agri-ai-header-actions">
              <button
                type="button"
                className="agri-ai-icon-button"
                onClick={() => void startNewConversation()}
                aria-label={text.newChat}
                title={text.newChat}
              >
                <Plus size={14.25} />
              </button>
              <button
                type="button"
                className="agri-ai-icon-button"
                onClick={closeAssistant}
                aria-label={text.close}
                title={text.close}
              >
                <X size={14.25} />
              </button>
            </div>
          </header>

          <div className="agri-ai-layout">
            <aside className="agri-ai-history" aria-label={text.history}>
              <span className="agri-ai-history-title">{text.history}</span>
              {conversations.length === 0 && (
                <span className="agri-ai-history-empty">{text.newChat}</span>
              )}
              {conversations.map((conversation) => (
                <div
                  className={`agri-ai-history-item${conversation.conversation_id === conversationId
                    ? " is-active"
                    : ""
                    }`}
                  key={conversation.conversation_id}
                >
                  <button
                    className="agri-ai-history-open"
                    type="button"
                    onClick={() => void openConversation(conversation.conversation_id)}
                  >
                    {conversation.title}
                  </button>
                  <button
                    type="button"
                    aria-label={text.delete}
                    title={text.delete}
                    onClick={(event) =>
                      void removeConversation(event, conversation.conversation_id)
                    }
                  >
                    <Trash2 size={10.5} />
                  </button>
                </div>
              ))}
            </aside>

            <div className="agri-ai-main">
              <div className="agri-ai-messages" ref={messagesRef}>
                {messages.length === 0 && !loading && (
                  <div className="agri-ai-empty">
                    <MessageCircle size={18.75} aria-hidden="true" />
                    <strong>{text.greeting}</strong>
                    <p>{text.greetingPrompt}</p>
                  </div>
                )}
                {messages.map((message, index) => (
                  <article
                    className={`agri-ai-message agri-ai-message-${message.role}`}
                    key={`${message.created_at || "message"}-${index}`}
                  >
                    <span className="agri-ai-message-author">
                      {message.role === "user" ? text.you : text.assistant}
                    </span>
                    {message.role === "assistant" ? (
                      <div className="agri-ai-markdown">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p>{message.content}</p>
                    )}
                    {message.role === "assistant" &&
                      message.data_sources?.length > 0 && (
                        <div className="agri-ai-metadata">
                          <strong>{text.sources}</strong>
                          <ul>
                            {message.data_sources.map((source) => (
                              <li key={source}>{source}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    {message.role === "assistant" &&
                      message.source_links?.length > 0 && (
                        <div className="agri-ai-metadata">
                          <strong>{text.sources}</strong>
                          <ul>
                            {message.source_links.map((source) => {
                              const href = safeHttpsUrl(source.url);
                              return href ? (
                                <li key={href}>
                                  <a
                                    href={href}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    {source.label}
                                  </a>
                                </li>
                              ) : null;
                            })}
                          </ul>
                        </div>
                      )}
                    {message.role === "assistant" && message.data_timestamp && (
                      <div className="agri-ai-metadata">
                        <strong>{text.asOf}:</strong> {message.data_timestamp}
                      </div>
                    )}
                    {message.role === "assistant" &&
                      message.limitations?.length > 0 && (
                        <div className="agri-ai-metadata agri-ai-warning">
                          <strong>{text.limitations}</strong>
                          <ul>
                            {message.limitations.map((limitation) => (
                              <li key={limitation}>{limitation}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    {message.role === "assistant" &&
                      message.relevant_data?.length > 0 && (
                        <details className="agri-ai-data">
                          <summary>{text.data}</summary>
                          <pre>{JSON.stringify(message.relevant_data, null, 2)}</pre>
                        </details>
                      )}
                    {message.role === "assistant" &&
                      message.navigation_links?.map((link) => (
                        <button
                          className="agri-ai-navigation"
                          key={link.href}
                          type="button"
                          onClick={() => openNavigation(link)}
                        >
                          {text.goTo} {link.label}
                          <ExternalLink size={10.5} />
                        </button>
                      ))}
                    {message.role === "assistant" &&
                      message.suggested_questions?.length > 0 && (
                        <div className="agri-ai-followups">
                          {message.suggested_questions.map((question) => (
                            <button
                              className="agri-ai-navigation"
                              key={question}
                              type="button"
                              disabled={sending}
                              onClick={() => void sendMessage(question)}
                            >
                              {question}
                            </button>
                          ))}
                        </div>
                      )}
                  </article>
                ))}
                {sending && (
                  <div className="agri-ai-pending" role="status">
                    <LoaderCircle size={12.75} className="agri-ai-spin" />
                    <span>{text.title}…</span>
                  </div>
                )}
              </div>

              {voiceState !== "idle" && (
                <div className="agri-ai-voice-status" role="status">
                  <span className="agri-ai-voice-indicator" />
                  {voiceState === "live" ? text.voiceLive : text.voiceStarting}
                  <div className="agri-ai-voice-transcript" aria-live="polite">
                    <strong>{text.transcript}</strong>
                    {voiceTranscript.slice(-6).map((item, index) => (
                      <p key={`${item.speaker}-${index}`}>
                        <b>{item.speaker === "user" ? text.you : text.assistant}:</b>{" "}
                        {item.text}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {error && <p className="agri-ai-error" role="alert">{error}</p>}
              {!status?.enabled && status !== null && (
                <p className="agri-ai-disabled" role="status">{text.unavailable}</p>
              )}

              <div className="agri-ai-consent">
                <label>
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                  />
                  <span>{text.consent}</span>
                </label>
              </div>

              <form className="agri-ai-composer" onSubmit={handleSubmit}>
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder={text.placeholder}
                  rows={2}
                  maxLength={4000}
                  disabled={sending || voiceState !== "idle"}
                />
                <div className="agri-ai-composer-actions">
                  <button
                    type="button"
                    className="agri-ai-voice-button"
                    onClick={() => {
                      if (voiceState === "idle") void startVoice();
                      else stopVoice();
                    }}
                    disabled={sending || (!status?.voice_available && voiceState === "idle")}
                    aria-label={voiceState === "idle" ? text.voice : text.stopVoice}
                    title={
                      status?.voice_available
                        ? voiceState === "idle"
                          ? text.voice
                          : text.stopVoice
                        : text.voiceUnavailable
                    }
                  >
                    {voiceState === "idle" ? <Mic size={13.5} /> : <Square size={12} />}
                  </button>
                  <button
                    type="submit"
                    className="agri-ai-send-button"
                    disabled={!input.trim() || sending || !status?.enabled}
                    aria-label={text.send}
                    title={text.send}
                  >
                    {sending ? (
                      <LoaderCircle size={13.5} className="agri-ai-spin" />
                    ) : (
                      <Send size={13.5} />
                    )}
                  </button>
                </div>
              </form>

              {status?.suggested_questions?.length > 0 && messages.length === 0 && (
                <div className="agri-ai-suggestions">
                  {status.suggested_questions.map((question) => (
                    <button
                      type="button"
                      key={question}
                      disabled={sending || !status?.enabled}
                      onClick={() => void sendMessage(question)}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <button
        type="button"
        className={`agri-ai-launcher${isOpen ? " is-open" : ""}`}
        onClick={() => {
          if (isOpen) closeAssistant();
          else {
            setError("");
            setIsOpen(true);
          }
        }}
        aria-label={isOpen ? text.close : text.open}
        aria-expanded={isOpen}
      >
        {isOpen ? <ChevronDown size={15.75} /> : <Bot size={17.25} />}
      </button>
    </div>
  );
}

export default AgriAIAssistant;
