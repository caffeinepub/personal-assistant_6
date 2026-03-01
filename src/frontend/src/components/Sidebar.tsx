import { X } from "lucide-react";
import type React from "react";

type CommandGroup = {
  category: string;
  commands: string[];
};

const commandGroups: CommandGroup[] = [
  {
    category: "📚 Study",
    commands: [
      "Open calculator",
      "Solve math problem",
      "Wikipedia search",
      "Convert units",
    ],
  },
  {
    category: "🌐 Web",
    commands: [
      "Open Google",
      "Open YouTube",
      "Open Gmail",
      "Search on Google",
      "Open ChatGPT",
      "Open LinkedIn",
      "Open Instagram",
      "Open WhatsApp Web",
    ],
  },
  {
    category: "🛠️ Utility",
    commands: [
      "What time is it",
      "What is today's date",
      "Set reminder",
      "Start stopwatch",
      "Set timer",
      "Tell motivational quote",
      "Tell joke",
      "Current weather",
      "News update",
      "Battery status",
    ],
  },
  {
    category: "🎬 Entertainment",
    commands: [
      "Play music",
      "Play Tamil song",
      "Play English song",
      "Play relaxing music",
      "Tell movie recommendation",
      "Tell trending movie",
      "Who is (celebrity name)",
      "Open music",
    ],
  },
  {
    category: "⚙️ System",
    commands: [
      "Change theme to dark",
      "Change theme to light",
      "Change theme to pink",
      "Clear chat",
      "Increase volume",
      "Decrease volume",
      "Open notes",
      "Save note",
      "Show my tasks",
      "Add task",
    ],
  },
  {
    category: "✨ Bonus",
    commands: [
      "Generate random number",
      "Flip a coin",
      "Tell today's horoscope",
      "Tell programming joke",
      "Show calendar",
      "Open camera",
      "Shutdown assistant",
    ],
  },
];

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  onCommandClick: (command: string) => void;
};

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  onCommandClick,
}) => {
  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? "visible" : ""}`}
        onClick={onClose}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        role="button"
        tabIndex={-1}
        aria-label="Close sidebar"
      />

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="flex items-center justify-between">
            <span className="sidebar-title">Voice Commands</span>
            <button
              type="button"
              className="overlay-close md:hidden"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        <div className="sidebar-scroll">
          {commandGroups.map((group) => (
            <div key={group.category} className="cmd-category">
              <div className="cmd-category-header">{group.category}</div>
              {group.commands.map((cmd) => (
                <button
                  type="button"
                  key={cmd}
                  className="cmd-chip"
                  onClick={() => {
                    onCommandClick(cmd.toLowerCase());
                    onClose();
                  }}
                >
                  {cmd}
                </button>
              ))}
            </div>
          ))}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
