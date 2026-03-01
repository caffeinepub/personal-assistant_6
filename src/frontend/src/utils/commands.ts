export type CommandResult = {
  response: string;
  action?: () => void;
};

const motivationalQuotes = [
  "Believe you can and you're halfway there. — Theodore Roosevelt",
  "The secret of getting ahead is getting started. — Mark Twain",
  "It does not matter how slowly you go as long as you do not stop. — Confucius",
  "Success is not final, failure is not fatal: It is the courage to continue that counts. — Churchill",
  "You are never too old to set another goal or to dream a new dream. — C.S. Lewis",
  "The future belongs to those who believe in the beauty of their dreams. — Eleanor Roosevelt",
  "Everything you've ever wanted is on the other side of fear. — George Addair",
  "Hardships often prepare ordinary people for an extraordinary destiny. — C.S. Lewis",
];

const jokes = [
  "Why don't scientists trust atoms? Because they make up everything!",
  "Why did the scarecrow win an award? Because he was outstanding in his field!",
  "What do you call a fake noodle? An impasta!",
  "Why did the bicycle fall over? It was two-tired!",
  "I told my wife she was drawing her eyebrows too high. She looked surprised.",
  "What do you call cheese that isn't yours? Nacho cheese!",
  "Why can't you explain puns to kleptomaniacs? They always take things literally.",
];

const programmingJokes = [
  "Why do programmers prefer dark mode? Because light attracts bugs!",
  "A SQL query walks into a bar, walks up to two tables and asks... can I join you?",
  "Why do Java developers wear glasses? Because they don't C#!",
  "How many programmers does it take to change a light bulb? None, that's a hardware problem.",
  "Why was the JavaScript developer sad? Because they didn't know how to 'null' their feelings.",
  "I would tell you a joke about recursion, but first I would tell you a joke about recursion.",
  "A programmer's partner says 'Go to the store, get a gallon of milk, and if they have eggs, get a dozen.' They come home with 12 gallons of milk.",
];

const movieRecommendations = [
  "Inception (2010) — A mind-bending sci-fi thriller about dream heists.",
  "The Shawshank Redemption (1994) — An inspiring story of hope and friendship.",
  "Interstellar (2014) — A visually stunning space epic about love and science.",
  "Parasite (2019) — A masterful class-warfare thriller. Must watch!",
  "The Dark Knight (2008) — The definitive superhero film, a crime epic.",
  "Spirited Away (2001) — A magical animated adventure for all ages.",
];

const trendingMovies = [
  "Dune: Part Two (2024) — Epic sci-fi continuation of the Atreides saga.",
  "Deadpool & Wolverine (2024) — Marvel's wildest crossover yet.",
  "Inside Out 2 (2024) — Pixar's emotional sequel exploring teenage feelings.",
  "Alien: Romulus (2024) — A terrifying return to the Alien universe.",
  "Twisters (2024) — High-octane storm chasing action spectacular.",
];

const horoscopes = [
  "The stars align in your favor today. Take bold action toward your dreams!",
  "A surprise opportunity is heading your way — stay open to new possibilities.",
  "Your creative energy is at its peak. Express yourself and create something amazing.",
  "Focus on relationships today. A meaningful connection is waiting to be deepened.",
  "Financial good fortune is on the horizon. Trust your instincts in decisions.",
  "Adventure calls! Step outside your comfort zone and embrace the unknown.",
  "Your hard work is about to pay off. Keep pushing forward with confidence.",
  "Listen to your intuition today — it's stronger than you think.",
  "A period of clarity is beginning. Use this to make important decisions.",
  "Joy and laughter surround you. Share your good mood with those around you.",
  "New beginnings are possible when you release what no longer serves you.",
  "Your energy is magnetic today. People are drawn to your presence.",
];

export function processCommand(
  transcript: string,
  options: {
    onThemeChange: (theme: "dark" | "light" | "pink") => void;
    onClearChat: () => void;
    onOpenNotes: () => void;
    onOpenTasks: () => void;
    onShowCalendar: () => void;
    onShowCamera: () => void;
    onStartStopwatch: () => void;
    onStopStopwatch: () => void;
    onStartTimer: (seconds: number) => void;
    onStopTimer: () => void;
    onSetVolume: (show: boolean) => void;
    onSaveNote: (text: string) => void;
    onAddTask: (text: string) => void;
    onShutdown: () => void;
  },
): CommandResult {
  const text = transcript.toLowerCase().trim();

  // ─── Study Commands ───────────────────────────────────────────────────

  if (text.includes("open calculator")) {
    window.open("https://www.google.com/search?q=calculator", "_blank");
    return { response: "Opening calculator for you!" };
  }

  if (text.includes("solve math") || text.includes("calculate")) {
    const mathMatch = text.match(/(?:solve|calculate|what is|compute)\s+(.+)/i);
    if (mathMatch) {
      try {
        // Safe math eval using Function
        const expr = mathMatch[1]
          .replace(/[^0-9+\-*/().\s^%]/g, "")
          .replace(/\^/g, "**");
        if (expr.trim()) {
          const result = new Function(`return ${expr}`)();
          return { response: `The answer is: ${result}` };
        }
      } catch {
        return {
          response:
            "I couldn't solve that. Please say a clear math expression like 'solve 25 times 4'.",
        };
      }
    }
    return {
      response:
        "Please say a math expression after 'solve', like 'solve 10 plus 5'.",
    };
  }

  if (text.includes("wikipedia")) {
    const query = text.replace(/wikipedia\s*(search)?(\s*for)?/i, "").trim();
    const searchTerm = query || "wikipedia";
    window.open(
      `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(searchTerm)}`,
      "_blank",
    );
    return {
      response: `Searching Wikipedia for "${searchTerm || "your query"}"`,
    };
  }

  if (text.includes("convert units") || text.includes("unit conversion")) {
    window.open("https://www.unitconverters.net/", "_blank");
    return {
      response:
        "Opening a unit converter. You can say things like 'convert 5 kilometers to miles'.",
    };
  }

  // ─── Web Commands ─────────────────────────────────────────────────────

  if (text.includes("open google")) {
    window.open("https://google.com", "_blank");
    return { response: "Opening Google!" };
  }

  if (text.includes("open youtube")) {
    window.open("https://youtube.com", "_blank");
    return { response: "Opening YouTube!" };
  }

  if (text.includes("open gmail")) {
    window.open("https://gmail.com", "_blank");
    return { response: "Opening Gmail!" };
  }

  if (text.match(/search\s+(?:on\s+)?google\s+(?:for\s+)?(.+)/i)) {
    const match = text.match(/search\s+(?:on\s+)?google\s+(?:for\s+)?(.+)/i);
    const query = match?.[1] ?? "";
    window.open(
      `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      "_blank",
    );
    return { response: `Searching Google for "${query}"` };
  }

  if (text.includes("search") && text.includes("google")) {
    const query = text.replace(/search|google|on|for/gi, "").trim();
    if (query) {
      window.open(
        `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        "_blank",
      );
      return { response: `Searching Google for "${query}"` };
    }
  }

  if (text.includes("open chatgpt")) {
    window.open("https://chatgpt.com", "_blank");
    return { response: "Opening ChatGPT!" };
  }

  if (text.includes("open linkedin")) {
    window.open("https://linkedin.com", "_blank");
    return { response: "Opening LinkedIn!" };
  }

  if (text.includes("open instagram")) {
    window.open("https://instagram.com", "_blank");
    return { response: "Opening Instagram!" };
  }

  if (text.includes("whatsapp")) {
    window.open("https://web.whatsapp.com", "_blank");
    return { response: "Opening WhatsApp Web!" };
  }

  // ─── Utility Commands ─────────────────────────────────────────────────

  if (
    text.includes("what time") ||
    text.includes("current time") ||
    text.includes("time is it")
  ) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return { response: `The current time is ${timeStr}.` };
  }

  if (
    text.includes("today's date") ||
    text.includes("what is the date") ||
    text.includes("what date")
  ) {
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    return { response: `Today is ${dateStr}.` };
  }

  if (text.includes("set reminder")) {
    const reminderText = text
      .replace(/set\s+reminder\s*(to|for|about)?/i, "")
      .trim();
    const minutes = 1;
    setTimeout(
      () => {
        alert(`⏰ Reminder: ${reminderText || "Your reminder is here!"}`);
      },
      minutes * 60 * 1000,
    );
    return {
      response: `Reminder set! I'll remind you in ${minutes} minute${minutes > 1 ? "s" : ""}: "${reminderText || "your reminder"}"`,
    };
  }

  if (text.includes("start stopwatch")) {
    options.onStartStopwatch();
    return {
      response: "Stopwatch started! I'll keep track of the time for you.",
    };
  }

  if (text.includes("stop stopwatch") || text.includes("reset stopwatch")) {
    options.onStopStopwatch();
    return { response: "Stopwatch stopped." };
  }

  if (text.includes("set timer") || text.includes("timer for")) {
    const minMatch = text.match(/(\d+)\s*(?:minute|min)/i);
    const secMatch = text.match(/(\d+)\s*(?:second|sec)/i);
    const hours = text.match(/(\d+)\s*(?:hour|hr)/i);
    let totalSeconds = 0;
    if (hours) totalSeconds += Number.parseInt(hours[1]) * 3600;
    if (minMatch) totalSeconds += Number.parseInt(minMatch[1]) * 60;
    if (secMatch) totalSeconds += Number.parseInt(secMatch[1]);
    if (totalSeconds === 0) totalSeconds = 60;
    options.onStartTimer(totalSeconds);
    const display =
      totalSeconds >= 60
        ? `${Math.floor(totalSeconds / 60)} minute${Math.floor(totalSeconds / 60) > 1 ? "s" : ""}`
        : `${totalSeconds} seconds`;
    return {
      response: `Timer set for ${display}. I'll let you know when it's done!`,
    };
  }

  if (
    text.includes("motivational quote") ||
    text.includes("inspire me") ||
    text.includes("motivation")
  ) {
    const quote =
      motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
    return { response: `Here's some inspiration: "${quote}"` };
  }

  if (text.includes("tell joke") || text.includes("joke")) {
    const joke = jokes[Math.floor(Math.random() * jokes.length)];
    return { response: joke };
  }

  if (text.includes("weather")) {
    window.open("https://wttr.in", "_blank");
    return {
      response:
        "Opening weather forecast. You can also enable location for accurate local weather!",
    };
  }

  if (text.includes("news")) {
    window.open("https://news.google.com", "_blank");
    return { response: "Opening Google News for the latest updates!" };
  }

  if (text.includes("battery")) {
    if ("getBattery" in navigator) {
      (
        navigator as Navigator & {
          getBattery: () => Promise<{ level: number; charging: boolean }>;
        }
      )
        .getBattery()
        .then((battery) => {
          const level = Math.round(battery.level * 100);
          const charging = battery.charging ? "and charging" : "not charging";
          window.dispatchEvent(
            new CustomEvent("assistantResponse", {
              detail: `Your battery is at ${level}% ${charging}.`,
            }),
          );
        });
      return { response: "Checking battery status..." };
    }
    return { response: "Battery API isn't available in your browser." };
  }

  // ─── Entertainment Commands ────────────────────────────────────────────

  if (
    text.includes("play music") &&
    !text.includes("tamil") &&
    !text.includes("english") &&
    !text.includes("relaxing")
  ) {
    window.open("https://open.spotify.com", "_blank");
    return { response: "Opening Spotify! Enjoy the music 🎵" };
  }

  if (text.includes("play tamil") || text.includes("tamil song")) {
    window.open(
      "https://www.youtube.com/results?search_query=best+tamil+songs+2024",
      "_blank",
    );
    return { response: "Opening Tamil songs on YouTube for you!" };
  }

  if (text.includes("play english") || text.includes("english song")) {
    window.open(
      "https://www.youtube.com/results?search_query=best+english+songs+2024",
      "_blank",
    );
    return { response: "Opening English songs on YouTube!" };
  }

  if (text.includes("relaxing music") || text.includes("calm music")) {
    window.open(
      "https://www.youtube.com/results?search_query=relaxing+music+stress+relief",
      "_blank",
    );
    return { response: "Opening relaxing music on YouTube. Time to unwind 🎵" };
  }

  if (
    text.includes("movie recommendation") ||
    text.includes("recommend a movie")
  ) {
    const movie =
      movieRecommendations[
        Math.floor(Math.random() * movieRecommendations.length)
      ];
    return { response: `I recommend: ${movie}` };
  }

  if (text.includes("trending movie") || text.includes("popular movie")) {
    const movie =
      trendingMovies[Math.floor(Math.random() * trendingMovies.length)];
    return { response: `Currently trending: ${movie}` };
  }

  if (text.match(/who\s+is\s+(.+)/i)) {
    const match = text.match(/who\s+is\s+(.+)/i);
    const name = match?.[1] ?? "";
    window.open(
      `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(name)}`,
      "_blank",
    );
    return { response: `Searching Wikipedia for information about ${name}.` };
  }

  if (text.includes("open music")) {
    window.open("https://music.youtube.com", "_blank");
    return { response: "Opening YouTube Music!" };
  }

  // ─── System Commands ──────────────────────────────────────────────────

  if (
    text.includes("change theme to dark") ||
    text.includes("dark theme") ||
    text.includes("dark mode")
  ) {
    options.onThemeChange("dark");
    return { response: "Switched to dark theme. Easier on the eyes!" };
  }

  if (
    text.includes("change theme to light") ||
    text.includes("light theme") ||
    text.includes("light mode")
  ) {
    options.onThemeChange("light");
    return { response: "Switched to light theme!" };
  }

  if (text.includes("change theme to pink") || text.includes("pink theme")) {
    options.onThemeChange("pink");
    return { response: "Switched to pink theme. Looking vibrant!" };
  }

  if (text.includes("clear chat")) {
    options.onClearChat();
    return { response: "Chat cleared! Fresh start." };
  }

  if (text.includes("increase volume")) {
    options.onSetVolume(true);
    return {
      response: "I've shown the volume control. You can adjust it from there.",
    };
  }

  if (text.includes("decrease volume")) {
    options.onSetVolume(true);
    return {
      response:
        "I've shown the volume control. Drag left to decrease the volume.",
    };
  }

  if (text.includes("open notes")) {
    options.onOpenNotes();
    return { response: "Opening your notes!" };
  }

  if (text.includes("save note")) {
    const noteText = text.replace(/save\s+note\s*(that|:)?/i, "").trim();
    if (noteText) {
      options.onSaveNote(noteText);
      return { response: `Note saved: "${noteText}"` };
    }
    return {
      response:
        "What would you like to save? Try saying 'save note buy groceries tomorrow'.",
    };
  }

  if (
    text.includes("show my tasks") ||
    text.includes("show tasks") ||
    text.includes("my tasks")
  ) {
    options.onOpenTasks();
    return { response: "Here are your tasks!" };
  }

  if (text.includes("add task")) {
    const taskText = text.replace(/add\s+task\s*(to\s+)?/i, "").trim();
    if (taskText) {
      options.onAddTask(taskText);
      return { response: `Task added: "${taskText}"` };
    }
    return {
      response:
        "What task should I add? Try saying 'add task finish the report'.",
    };
  }

  // ─── Bonus Commands ───────────────────────────────────────────────────

  if (text.includes("random number")) {
    const num = Math.floor(Math.random() * 1000) + 1;
    return { response: `Your random number is: ${num}` };
  }

  if (text.includes("flip a coin") || text.includes("flip coin")) {
    const result = Math.random() < 0.5 ? "Heads" : "Tails";
    return { response: `🪙 I flipped the coin and it landed on: ${result}!` };
  }

  if (text.includes("horoscope")) {
    const sign = [
      "aries",
      "taurus",
      "gemini",
      "cancer",
      "leo",
      "virgo",
      "libra",
      "scorpio",
      "sagittarius",
      "capricorn",
      "aquarius",
      "pisces",
    ];
    const foundSign = sign.find((s) => text.includes(s));
    const horoscope = horoscopes[Math.floor(Math.random() * horoscopes.length)];
    const signDisplay = foundSign
      ? foundSign.charAt(0).toUpperCase() + foundSign.slice(1)
      : "your sign";
    return { response: `Today's horoscope for ${signDisplay}: ${horoscope}` };
  }

  if (text.includes("programming joke")) {
    const joke =
      programmingJokes[Math.floor(Math.random() * programmingJokes.length)];
    return { response: joke };
  }

  if (text.includes("show calendar") || text.includes("open calendar")) {
    options.onShowCalendar();
    return { response: "Here's the calendar!" };
  }

  if (text.includes("open camera") || text.includes("show camera")) {
    options.onShowCamera();
    return {
      response: "Opening camera. Please allow camera access if prompted.",
    };
  }

  if (
    text.includes("shutdown") ||
    text.includes("goodbye") ||
    text.includes("bye assistant")
  ) {
    options.onShutdown();
    return {
      response:
        "Goodbye! It was a pleasure assisting you. Have a wonderful day! 👋",
    };
  }

  // ─── Fallback ─────────────────────────────────────────────────────────
  return {
    response: `I heard you say: "${transcript}". I'm not sure how to handle that command yet. Try asking me to open a website, tell a joke, or check the time!`,
  };
}
