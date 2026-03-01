import { Bot, Menu, Mic, MicOff, Volume2 } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Toaster, toast } from "sonner";

import { useAddNote, useAddTask } from "./hooks/useQueries";
import { useVoiceAssistant } from "./hooks/useVoiceAssistant";
import { processCommand } from "./utils/commands";

import CalendarOverlay from "./components/CalendarOverlay";
import CameraOverlay from "./components/CameraOverlay";
import NotesOverlay from "./components/NotesOverlay";
import Sidebar from "./components/Sidebar";
import TasksOverlay from "./components/TasksOverlay";

type Theme = "dark" | "light" | "pink";
type OverlayType = "notes" | "tasks" | "calendar" | "camera" | null;

type StopwatchState = {
  active: boolean;
  elapsed: number; // seconds
};

type TimerState = {
  active: boolean;
  remaining: number; // seconds
  total: number;
};

function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (h > 0) return `${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
}

const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme>("dark");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overlay, setOverlay] = useState<OverlayType>(null);
  const [showVolume, setShowVolume] = useState(false);
  const [volume, setVolume] = useState(1);
  const [stopwatch, setStopwatch] = useState<StopwatchState>({
    active: false,
    elapsed: 0,
  });
  const [timer, setTimer] = useState<TimerState>({
    active: false,
    remaining: 0,
    total: 0,
  });
  const stopwatchRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const addNoteMutation = useAddNote();
  const addTaskMutation = useAddTask();

  // Stopwatch
  const startStopwatch = useCallback(() => {
    setStopwatch({ active: true, elapsed: 0 });
    if (stopwatchRef.current) clearInterval(stopwatchRef.current);
    stopwatchRef.current = setInterval(() => {
      setStopwatch((prev) => ({ ...prev, elapsed: prev.elapsed + 1 }));
    }, 1000);
  }, []);

  const stopStopwatch = useCallback(() => {
    if (stopwatchRef.current) clearInterval(stopwatchRef.current);
    setStopwatch({ active: false, elapsed: 0 });
  }, []);

  // Timer
  const startTimer = useCallback((secs: number) => {
    setTimer({ active: true, remaining: secs, total: secs });
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev.remaining <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          toast.success("⏰ Timer is done!");
          window.speechSynthesis?.speak(
            new SpeechSynthesisUtterance("Your timer is done!"),
          );
          return { active: false, remaining: 0, total: prev.total };
        }
        return { ...prev, remaining: prev.remaining - 1 };
      });
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimer({ active: false, remaining: 0, total: 0 });
  }, []);

  // Keep processAndRespond in a ref to avoid stale closure issues
  const processAndRespondRef = useRef<(text: string) => void>(() => {});

  // Handle command chip clicks from sidebar
  const handleCommandTrigger = useCallback((commandText: string) => {
    processAndRespondRef.current(commandText);
  }, []);

  const {
    micStatus,
    messages,
    isSupported,
    startListening,
    addUserMessage,
    addAssistantMessage,
    clearMessages,
    setIdleStatus,
    setDisabledStatus,
  } = useVoiceAssistant({
    volume,
    onTranscript: (transcript: string) => {
      addUserMessage(transcript);
      processAndRespondRef.current(transcript);
    },
  });

  const processAndRespond = useCallback(
    (text: string) => {
      const result = processCommand(text, {
        onThemeChange: (t) => setTheme(t),
        onClearChat: () => clearMessages(),
        onOpenNotes: () => setOverlay("notes"),
        onOpenTasks: () => setOverlay("tasks"),
        onShowCalendar: () => setOverlay("calendar"),
        onShowCamera: () => setOverlay("camera"),
        onStartStopwatch: startStopwatch,
        onStopStopwatch: stopStopwatch,
        onStartTimer: startTimer,
        onStopTimer: stopTimer,
        onSetVolume: (show) => setShowVolume(show),
        onSaveNote: (note) => {
          addNoteMutation.mutate(note, {
            onSuccess: () => toast.success("Note saved!"),
            onError: () => toast.error("Failed to save note"),
          });
        },
        onAddTask: (task) => {
          addTaskMutation.mutate(task, {
            onSuccess: () => toast.success("Task added!"),
            onError: () => toast.error("Failed to add task"),
          });
        },
        onShutdown: () => setDisabledStatus(),
      });

      addAssistantMessage(result.response);
      setIdleStatus();
    },
    [
      addAssistantMessage,
      addNoteMutation,
      addTaskMutation,
      clearMessages,
      setDisabledStatus,
      setIdleStatus,
      startStopwatch,
      stopStopwatch,
      startTimer,
      stopTimer,
    ],
  );

  // Keep ref up to date
  processAndRespondRef.current = processAndRespond;

  // Scroll to bottom when messages change
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally trigger on messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Listen for battery API response
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      addAssistantMessage(detail);
    };
    window.addEventListener("assistantResponse", handler);
    return () => window.removeEventListener("assistantResponse", handler);
  }, [addAssistantMessage]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (stopwatchRef.current) clearInterval(stopwatchRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const isListening = micStatus === "listening";
  const isProcessing = micStatus === "processing";
  const isDisabled = micStatus === "disabled";

  const statusText = isDisabled
    ? "Assistant shutdown"
    : isListening
      ? "Listening..."
      : isProcessing
        ? "Processing..."
        : "Click mic to speak";

  // Theme class on root
  const themeClass =
    theme === "light" ? "theme-light" : theme === "pink" ? "theme-pink" : "";

  const handleMicClick = () => {
    if (isDisabled) return;
    if (isListening) return;
    startListening();
  };

  return (
    <div
      className={themeClass}
      style={{ height: "100vh", display: "flex", flexDirection: "column" }}
    >
      <div className="app-shell">
        {/* Mobile hamburger */}
        <button
          type="button"
          className="sidebar-toggle"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open sidebar"
        >
          <Menu size={18} color="white" />
        </button>

        {/* Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onCommandClick={handleCommandTrigger}
        />

        {/* Main */}
        <main className="main-area">
          {/* Header */}
          <header className="app-header">
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Bot size={22} style={{ color: "var(--brand-pink)" }} />
              <h1 className="app-title">Personal Assistant</h1>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "13px",
                color: "rgba(255,255,255,0.5)",
              }}
            >
              <span
                className={`status-dot ${isListening ? "listening" : ""}`}
              />
              {isDisabled ? "Offline" : isListening ? "Listening" : "Online"}
            </div>
          </header>

          {/* No support warning */}
          {!isSupported && (
            <div className="no-support-banner">
              ⚠️ Your browser doesn't support the Web Speech API. Please use
              Chrome or Edge for voice features.
            </div>
          )}

          {/* Interaction Zone */}
          <div className="interaction-zone">
            {/* Mic button */}
            <div className="mic-wrapper">
              {isListening && (
                <>
                  <div className="mic-ripple fast" />
                  <div
                    className="mic-ripple fast"
                    style={{ animationDelay: "0.27s" }}
                  />
                  <div
                    className="mic-ripple fast"
                    style={{ animationDelay: "0.54s" }}
                  />
                </>
              )}
              {!isListening && (
                <>
                  <div className="mic-ripple" />
                  <div className="mic-ripple" />
                  <div className="mic-ripple" />
                </>
              )}

              <button
                type="button"
                className={`mic-button ${isListening ? "listening" : ""} ${isDisabled ? "disabled" : ""}`}
                onClick={handleMicClick}
                aria-label={isListening ? "Stop listening" : "Start listening"}
                disabled={isDisabled}
              >
                {isDisabled ? (
                  <MicOff className="mic-icon" />
                ) : (
                  <Mic className="mic-icon" />
                )}
              </button>
            </div>

            {/* Status */}
            <p className={`mic-status ${isListening ? "listening" : ""}`}>
              {statusText}
            </p>

            {/* Volume slider */}
            {showVolume && (
              <div className="volume-row">
                <Volume2
                  size={16}
                  style={{ color: "var(--brand-pink)", flexShrink: 0 }}
                />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  className="volume-slider"
                  onChange={(e) => setVolume(Number.parseFloat(e.target.value))}
                />
                <span
                  style={{
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.5)",
                    minWidth: "36px",
                    textAlign: "right",
                  }}
                >
                  {Math.round(volume * 100)}%
                </span>
              </div>
            )}

            {/* Stopwatch */}
            {stopwatch.active && (
              <div className="timer-display">
                <span>⏱ {formatTime(stopwatch.elapsed)}</span>
                <button
                  type="button"
                  className="timer-stop-btn"
                  onClick={stopStopwatch}
                >
                  Stop
                </button>
              </div>
            )}

            {/* Timer countdown */}
            {timer.active && (
              <div className="timer-display">
                <span>⏰ {formatTime(timer.remaining)}</span>
                <button
                  type="button"
                  className="timer-stop-btn"
                  onClick={stopTimer}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Chat */}
          <div className="chat-area">
            {messages.length === 0 ? (
              <div className="chat-empty">
                <Bot className="chat-empty-icon" />
                <p className="chat-empty-text">
                  Say something, or click a command in the sidebar
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className={`chat-message ${msg.role}`}>
                  <span className="chat-label">
                    {msg.role === "user" ? "You" : "Assistant"}
                  </span>
                  <div className="chat-bubble">
                    {msg.text}
                    {msg.isTyping && <span className="typing-cursor" />}
                  </div>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Footer */}
          <footer className="app-footer">
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              caffeine.ai
            </a>
          </footer>
        </main>

        {/* Overlays */}
        {overlay === "notes" && (
          <NotesOverlay onClose={() => setOverlay(null)} />
        )}
        {overlay === "tasks" && (
          <TasksOverlay onClose={() => setOverlay(null)} />
        )}
        {overlay === "calendar" && (
          <CalendarOverlay onClose={() => setOverlay(null)} />
        )}
        {overlay === "camera" && (
          <CameraOverlay onClose={() => setOverlay(null)} />
        )}

        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "var(--brand-surface)",
              border: "1px solid var(--brand-border)",
              color: "white",
            },
          }}
        />
      </div>
    </div>
  );
};

export default App;
