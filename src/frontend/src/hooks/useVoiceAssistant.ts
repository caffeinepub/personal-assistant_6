import { useCallback, useEffect, useRef, useState } from "react";

export type MicStatus = "idle" | "listening" | "processing" | "disabled";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  isTyping?: boolean;
};

// Web Speech API types
interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult:
    | ((this: ISpeechRecognition, ev: ISpeechRecognitionEvent) => void)
    | null;
  onerror: ((this: ISpeechRecognition, ev: { error: string }) => void) | null;
  onend: ((this: ISpeechRecognition) => void) | null;
}

interface ISpeechRecognitionEvent {
  readonly results: {
    [index: number]: { [index: number]: { transcript: string } };
    length: number;
  };
}

type SpeechRecognitionConstructor = new () => ISpeechRecognition;

type UseVoiceAssistantOptions = {
  onTranscript: (transcript: string) => void;
  volume: number;
};

const TYPING_SPEED_MS = 28;

export function useVoiceAssistant({
  onTranscript,
  volume,
}: UseVoiceAssistantOptions) {
  const [micStatus, setMicStatus] = useState<MicStatus>("idle");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const volumeRef = useRef(volume);
  // Keep onTranscript in a ref so we can reference it from the effect without re-registering
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    const w = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRecognitionCtor =
      w.SpeechRecognition ?? w.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event: ISpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setMicStatus("processing");
      onTranscriptRef.current(transcript);
    };

    recognition.onerror = (event: { error: string }) => {
      console.error("Speech recognition error:", event.error);
      setMicStatus("idle");
    };

    recognition.onend = () => {
      setMicStatus((prev) => {
        if (prev === "listening") return "processing";
        return prev;
      });
    };

    recognitionRef.current = recognition;
  }, []);

  const startListening = useCallback(() => {
    if (!recognitionRef.current || micStatus !== "idle") return;
    try {
      recognitionRef.current.start();
      setMicStatus("listening");
    } catch (e) {
      console.error("Failed to start recognition:", e);
    }
  }, [micStatus]);

  const addUserMessage = useCallback((text: string) => {
    const id = `user-${Date.now()}`;
    setMessages((prev) => [...prev, { id, role: "user", text }]);
    return id;
  }, []);

  const addAssistantMessage = useCallback((text: string) => {
    const id = `assist-${Date.now()}-${Math.random()}`;

    setMessages((prev) => [
      ...prev,
      { id, role: "assistant", text: "", isTyping: true },
    ]);

    let i = 0;
    if (typingTimerRef.current) clearInterval(typingTimerRef.current);

    typingTimerRef.current = setInterval(() => {
      i++;
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === id
            ? { ...msg, text: text.slice(0, i), isTyping: i < text.length }
            : msg,
        ),
      );
      if (i >= text.length) {
        if (typingTimerRef.current) clearInterval(typingTimerRef.current);
      }
    }, TYPING_SPEED_MS);

    // Speech synthesis
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.volume = volumeRef.current;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }

    return id;
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const setIdleStatus = useCallback(() => {
    setMicStatus("idle");
  }, []);

  const setDisabledStatus = useCallback(() => {
    setMicStatus("disabled");
    recognitionRef.current?.abort();
  }, []);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
      window.speechSynthesis?.cancel();
    };
  }, []);

  return {
    micStatus,
    messages,
    isSupported,
    startListening,
    addUserMessage,
    addAssistantMessage,
    clearMessages,
    setIdleStatus,
    setDisabledStatus,
  };
}
