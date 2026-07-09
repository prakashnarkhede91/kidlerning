import React, { useState, useEffect, useRef, useCallback } from "react";
import { Home, Star, ArrowLeft, Volume2, RotateCcw, Sparkles } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const ALPHABET = [
  { letter: "A", word: "Apple", emoji: "🍎" },
  { letter: "B", word: "Ball", emoji: "⚽" },
  { letter: "C", word: "Cat", emoji: "🐱" },
  { letter: "D", word: "Dog", emoji: "🐶" },
  { letter: "E", word: "Elephant", emoji: "🐘" },
  { letter: "F", word: "Fish", emoji: "🐟" },
  { letter: "G", word: "Goat", emoji: "🐐" },
  { letter: "H", word: "Hat", emoji: "🎩" },
  { letter: "I", word: "Ice cream", emoji: "🍦" },
  { letter: "J", word: "Juice", emoji: "🧃" },
  { letter: "K", word: "Kite", emoji: "🪁" },
  { letter: "L", word: "Lion", emoji: "🦁" },
  { letter: "M", word: "Monkey", emoji: "🐵" },
  { letter: "N", word: "Nest", emoji: "🪺" },
  { letter: "O", word: "Owl", emoji: "🦉" },
  { letter: "P", word: "Penguin", emoji: "🐧" },
  { letter: "Q", word: "Queen", emoji: "👸" },
  { letter: "R", word: "Rabbit", emoji: "🐰" },
  { letter: "S", word: "Sun", emoji: "☀️" },
  { letter: "T", word: "Tiger", emoji: "🐯" },
  { letter: "U", word: "Umbrella", emoji: "☂️" },
  { letter: "V", word: "Van", emoji: "🚐" },
  { letter: "W", word: "Whale", emoji: "🐳" },
  { letter: "X", word: "Xylophone", emoji: "🎼" },
  { letter: "Y", word: "Yoyo", emoji: "🪀" },
  { letter: "Z", word: "Zebra", emoji: "🦓" },
];

const COUNT_EMOJIS = ["🍎", "⭐", "🎈", "🐟", "🌸", "🍪"];

const COLORS = [
  { name: "Red", hex: "#FF6B6B" },
  { name: "Blue", hex: "#4A90D9" },
  { name: "Yellow", hex: "#FFD23F" },
  { name: "Green", hex: "#4CAF7D" },
  { name: "Purple", hex: "#8C6FE6" },
  { name: "Orange", hex: "#FF9F45" },
  { name: "Pink", hex: "#FF8FB1" },
];

const SHAPES = ["Circle", "Square", "Triangle", "Star", "Heart", "Rectangle"];

const MATCH_EMOJIS = ["🐶", "🐱", "🐵", "🦁", "🐸", "🐼"];

const OPPOSITES = [
  { word: "Big", opposite: "Small", emoji: "🐘", oppEmoji: "🐭" },
  { word: "Hot", opposite: "Cold", emoji: "🔥", oppEmoji: "❄️" },
  { word: "Happy", opposite: "Sad", emoji: "😄", oppEmoji: "😢" },
  { word: "Up", opposite: "Down", emoji: "⬆️", oppEmoji: "⬇️" },
  { word: "Fast", opposite: "Slow", emoji: "🐆", oppEmoji: "🐢" },
  { word: "Day", opposite: "Night", emoji: "☀️", oppEmoji: "🌙" },
  { word: "Full", opposite: "Empty", emoji: "🥤", oppEmoji: "🫙" },
  { word: "Open", opposite: "Closed", emoji: "🚪", oppEmoji: "🔒" },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

async function speak(text, opts = {}) {
  try {
    // Native app (Capacitor on Android/iOS): the WebView does NOT implement
    // the Web Speech API, so route through the native Text-to-Speech plugin.
    if (typeof window !== "undefined" && window.Capacitor?.isNativePlatform?.()) {
      const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
      await TextToSpeech.speak({
        text,
        lang: "en-US",
        rate: opts.rate ?? 0.85,
        pitch: opts.pitch ?? 1.15,
        volume: 1.0,
        category: "ambient",
      });
      return;
    }
    // Regular browser (dev server, preview, plain website): Web Speech API.
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = opts.rate ?? 0.85;
    utter.pitch = opts.pitch ?? 1.15;
    window.speechSynthesis.speak(utter);
  } catch (e) {
    /* speech not available, fail silently */
  }
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickOptions(pool, correct, keyFn, count = 3) {
  const distractors = shuffle(pool.filter((p) => keyFn(p) !== keyFn(correct))).slice(
    0,
    count - 1
  );
  return shuffle([correct, ...distractors]);
}

/* ------------------------------------------------------------------ */
/* Shape rendering                                                     */
/* ------------------------------------------------------------------ */

function ShapeIcon({ type, fill, size = 90 }) {
  const common = { width: size, height: size, viewBox: "0 0 100 100" };
  switch (type) {
    case "Circle":
      return (
        <svg {...common}>
          <circle cx="50" cy="50" r="40" fill={fill} />
        </svg>
      );
    case "Square":
      return (
        <svg {...common}>
          <rect x="18" y="18" width="64" height="64" rx="10" fill={fill} />
        </svg>
      );
    case "Triangle":
      return (
        <svg {...common}>
          <polygon points="50,12 88,85 12,85" fill={fill} />
        </svg>
      );
    case "Star":
      return (
        <svg {...common}>
          <polygon
            points="50,5 61,35 95,35 68,57 78,91 50,70 22,91 32,57 5,35 39,35"
            fill={fill}
          />
        </svg>
      );
    case "Heart":
      return (
        <svg {...common}>
          <path
            d="M50,90 C18,66 3,45 3,27 C3,10 18,1 32,1 C42,1 48,8 50,16 C52,8 58,1 68,1 C82,1 97,10 97,27 C97,45 82,66 50,90 Z"
            fill={fill}
          />
        </svg>
      );
    case "Rectangle":
      return (
        <svg {...common}>
          <rect x="8" y="28" width="84" height="44" rx="10" fill={fill} />
        </svg>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
/* Mascot: "Sunny"                                                      */
/* ------------------------------------------------------------------ */

function Mascot({ mood = "happy", size = 100 }) {
  const faces = {
    happy: { eye: "M0,0 a3,3 0 1,0 0.1,0", mouth: "M-16,8 Q0,22 16,8" },
    excited: { eye: "star", mouth: "M-18,6 Q0,26 18,6 Q0,18 -18,6" },
    thinking: { eye: "M-4,0 h8", mouth: "M-10,12 Q0,8 10,12" },
    sad: { eye: "M0,0 a3,3 0 1,0 0.1,0", mouth: "M-14,16 Q0,4 14,16" },
  };
  const f = faces[mood] || faces.happy;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className="sunny-mascot">
      <g>
        {Array.from({ length: 12 }).map((_, i) => (
          <rect
            key={i}
            x="57"
            y="2"
            width="6"
            height="18"
            rx="3"
            fill="#FFD23F"
            transform={`rotate(${i * 30} 60 60)`}
          />
        ))}
        <circle cx="60" cy="60" r="34" fill="#FFD23F" stroke="#F5B700" strokeWidth="2" />
        <g transform="translate(48,54)">
          {f.eye === "star" ? (
            <polygon points="0,-5 1.5,-1.5 5,-1.5 2,1 3,4.5 0,2.5 -3,4.5 -2,1 -5,-1.5 -1.5,-1.5" fill="#2B2250" />
          ) : (
            <path d={f.eye} stroke="#2B2250" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          )}
        </g>
        <g transform="translate(72,54)">
          {f.eye === "star" ? (
            <polygon points="0,-5 1.5,-1.5 5,-1.5 2,1 3,4.5 0,2.5 -3,4.5 -2,1 -5,-1.5 -1.5,-1.5" fill="#2B2250" />
          ) : (
            <path d={f.eye} stroke="#2B2250" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          )}
        </g>
        <path
          d={f.mouth}
          transform="translate(60,64)"
          stroke="#2B2250"
          strokeWidth="3.4"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="42" cy="66" r="5" fill="#FF8FB1" opacity="0.7" />
        <circle cx="78" cy="66" r="5" fill="#FF8FB1" opacity="0.7" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Confetti burst                                                      */
/* ------------------------------------------------------------------ */

function Confetti({ show }) {
  if (!show) return null;
  const pieces = ["🎉", "⭐", "✨", "🎈", "🌟"];
  return (
    <div className="confetti-layer" aria-hidden="true">
      {Array.from({ length: 18 }).map((_, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 0.3}s`,
            fontSize: `${18 + Math.random() * 14}px`,
          }}
        >
          {pieces[i % pieces.length]}
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Top bar shared by all screens                                       */
/* ------------------------------------------------------------------ */

function TopBar({ title, accent, stars, onHome }) {
  return (
    <div className="topbar">
      <button className="round-btn" onClick={onHome} aria-label="Go home">
        <Home size={22} />
      </button>
      <div className="topbar-title" style={{ color: accent }}>
        {title}
      </div>
      <div className="star-pill">
        <Star size={18} fill="#FFD23F" stroke="#F5B700" />
        <span>{stars}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Home Screen                                                         */
/* ------------------------------------------------------------------ */

function HomeScreen({ stars, onSelect }) {
  const modules = [
    { id: "alphabet", label: "ABC Zoo", sub: "Letters & sounds", accent: "#FF6B6B", emoji: "🦁" },
    { id: "numbers", label: "Count Garden", sub: "Numbers 1–10", accent: "#4CAF7D", emoji: "🌻" },
    { id: "colors", label: "Color Splash", sub: "Name the colors", accent: "#8C6FE6", emoji: "🎨" },
    { id: "shapes", label: "Shape Safari", sub: "Spot the shapes", accent: "#FF9F45", emoji: "🔺" },
    { id: "trace", label: "Trace & Write", sub: "Letters & numbers", accent: "#FF8FB1", emoji: "✍️" },
    { id: "match", label: "Memory Match", sub: "Find the pairs", accent: "#35B7C4", emoji: "🃏" },
    { id: "opposites", label: "Opposites", sub: "Words that differ", accent: "#7C9CFF", emoji: "🔄" },
  ];
  return (
    <div className="home-wrap">
      <div className="star-pill home-star">
        <Star size={18} fill="#FFD23F" stroke="#F5B700" />
        <span>{stars}</span>
      </div>
      <Mascot mood="excited" size={110} />
      <h1 className="home-title">Little Explorers</h1>
      <p className="home-sub">Tap a land to start playing &amp; learning!</p>
      <div className="module-grid">
        {modules.map((m) => (
          <button
            key={m.id}
            className="module-card"
            style={{ "--accent": m.accent }}
            onClick={() => onSelect(m.id)}
          >
            <span className="module-emoji">{m.emoji}</span>
            <span className="module-label">{m.label}</span>
            <span className="module-sub">{m.sub}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Alphabet Zoo — explore grid + quiz mode                             */
/* ------------------------------------------------------------------ */

function AlphabetZone({ stars, addStar, onHome }) {
  const [mode, setMode] = useState("explore");
  return (
    <div className="screen">
      <TopBar title="ABC Zoo" accent="#FF6B6B" stars={stars} onHome={onHome} />
      <div className="mode-toggle">
        <button
          className={`toggle-btn ${mode === "explore" ? "active" : ""}`}
          style={{ "--accent": "#FF6B6B" }}
          onClick={() => setMode("explore")}
        >
          Explore
        </button>
        <button
          className={`toggle-btn ${mode === "quiz" ? "active" : ""}`}
          style={{ "--accent": "#FF6B6B" }}
          onClick={() => setMode("quiz")}
        >
          Quiz Me
        </button>
      </div>
      {mode === "explore" ? (
        <AlphabetExplore />
      ) : (
        <AlphabetQuiz addStar={addStar} />
      )}
    </div>
  );
}

function AlphabetExplore() {
  return (
    <div className="letter-grid">
      {ALPHABET.map((item) => (
        <button
          key={item.letter}
          className="letter-tile"
          onClick={() => speak(`${item.letter}. ${item.letter} for ${item.word}`)}
        >
          <span className="letter-big">{item.letter}</span>
          <span className="letter-emoji">{item.emoji}</span>
          <span className="letter-word">{item.word}</span>
        </button>
      ))}
    </div>
  );
}

function AlphabetQuiz({ addStar }) {
  const [question, setQuestion] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [confetti, setConfetti] = useState(false);
  const [mood, setMood] = useState("thinking");

  const newQuestion = useCallback(() => {
    const correct = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    const options = pickOptions(ALPHABET, correct, (x) => x.letter, 3);
    setQuestion({ correct, options });
    setFeedback(null);
    setMood("thinking");
    setTimeout(() => speak(`Find the letter for ${correct.word}`), 250);
  }, []);

  useEffect(() => {
    newQuestion();
    // eslint-disable-next-line
  }, []);

  if (!question) return null;

  function handleAnswer(opt) {
    if (feedback) return;
    const isCorrect = opt.letter === question.correct.letter;
    setFeedback(opt.letter);
    if (isCorrect) {
      setMood("excited");
      setConfetti(true);
      addStar();
      speak("Yay! That's right!");
      setTimeout(() => {
        setConfetti(false);
        newQuestion();
      }, 1400);
    } else {
      setMood("sad");
      speak("Try again!");
      setTimeout(() => setFeedback(null), 900);
    }
  }

  return (
    <div className="quiz-wrap">
      <Confetti show={confetti} />
      <div className="quiz-prompt-card" style={{ "--accent": "#FF6B6B" }}>
        <span className="quiz-emoji-big">{question.correct.emoji}</span>
        <button
          className="hear-btn"
          onClick={() => speak(`Find the letter for ${question.correct.word}`)}
        >
          <Volume2 size={20} /> {question.correct.word}
        </button>
      </div>
      <div className="options-row">
        {question.options.map((opt) => (
          <button
            key={opt.letter}
            className={`option-tile ${
              feedback === opt.letter
                ? opt.letter === question.correct.letter
                  ? "correct"
                  : "wrong"
                : ""
            }`}
            onClick={() => handleAnswer(opt)}
          >
            {opt.letter}
          </button>
        ))}
      </div>
      <div className="mascot-row">
        <Mascot mood={mood} size={72} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Count Garden — counting quiz                                        */
/* ------------------------------------------------------------------ */

function NumberZone({ stars, addStar, onHome }) {
  const [question, setQuestion] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [confetti, setConfetti] = useState(false);
  const [mood, setMood] = useState("thinking");

  const newQuestion = useCallback(() => {
    const count = 1 + Math.floor(Math.random() * 10);
    const emoji = COUNT_EMOJIS[Math.floor(Math.random() * COUNT_EMOJIS.length)];
    const numberPool = Array.from({ length: 10 }, (_, i) => i + 1);
    const options = pickOptions(numberPool, count, (x) => x, 3);
    setQuestion({ count, emoji, options });
    setFeedback(null);
    setMood("thinking");
    setTimeout(() => speak("How many do you see?"), 250);
  }, []);

  useEffect(() => {
    newQuestion();
  }, [newQuestion]);

  if (!question) return null;

  function handleAnswer(n) {
    if (feedback) return;
    const isCorrect = n === question.count;
    setFeedback(n);
    if (isCorrect) {
      setMood("excited");
      setConfetti(true);
      addStar();
      speak(`Yes! ${question.count}!`);
      setTimeout(() => {
        setConfetti(false);
        newQuestion();
      }, 1400);
    } else {
      setMood("sad");
      speak("Count again!");
      setTimeout(() => setFeedback(null), 900);
    }
  }

  return (
    <div className="screen">
      <TopBar title="Count Garden" accent="#4CAF7D" stars={stars} onHome={onHome} />
      <div className="quiz-wrap">
        <Confetti show={confetti} />
        <p className="quiz-instruction">How many do you see?</p>
        <div className="count-card" style={{ "--accent": "#4CAF7D" }}>
          {Array.from({ length: question.count }).map((_, i) => (
            <span key={i} className="count-emoji">
              {question.emoji}
            </span>
          ))}
        </div>
        <div className="options-row">
          {question.options.map((n) => (
            <button
              key={n}
              className={`option-tile ${
                feedback === n ? (n === question.count ? "correct" : "wrong") : ""
              }`}
              onClick={() => handleAnswer(n)}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="mascot-row">
          <Mascot mood={mood} size={72} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Color Splash — color matching quiz                                  */
/* ------------------------------------------------------------------ */

function ColorZone({ stars, addStar, onHome }) {
  const [question, setQuestion] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [confetti, setConfetti] = useState(false);
  const [mood, setMood] = useState("thinking");

  const newQuestion = useCallback(() => {
    const correct = COLORS[Math.floor(Math.random() * COLORS.length)];
    const options = pickOptions(COLORS, correct, (c) => c.name, 3);
    setQuestion({ correct, options });
    setFeedback(null);
    setMood("thinking");
    setTimeout(() => speak(`Find the color ${correct.name}`), 250);
  }, []);

  useEffect(() => {
    newQuestion();
  }, [newQuestion]);

  if (!question) return null;

  function handleAnswer(opt) {
    if (feedback) return;
    const isCorrect = opt.name === question.correct.name;
    setFeedback(opt.name);
    if (isCorrect) {
      setMood("excited");
      setConfetti(true);
      addStar();
      speak("Wonderful!");
      setTimeout(() => {
        setConfetti(false);
        newQuestion();
      }, 1400);
    } else {
      setMood("sad");
      speak("Try another one!");
      setTimeout(() => setFeedback(null), 900);
    }
  }

  return (
    <div className="screen">
      <TopBar title="Color Splash" accent="#8C6FE6" stars={stars} onHome={onHome} />
      <div className="quiz-wrap">
        <Confetti show={confetti} />
        <button
          className="hear-btn"
          style={{ "--accent": "#8C6FE6" }}
          onClick={() => speak(`Find the color ${question.correct.name}`)}
        >
          <Volume2 size={20} /> Find: {question.correct.name}
        </button>
        <div className="options-row">
          {question.options.map((opt) => (
            <button
              key={opt.name}
              className={`color-tile ${
                feedback === opt.name
                  ? opt.name === question.correct.name
                    ? "correct"
                    : "wrong"
                  : ""
              }`}
              style={{ background: opt.hex }}
              onClick={() => handleAnswer(opt)}
              aria-label={opt.name}
            />
          ))}
        </div>
        <div className="mascot-row">
          <Mascot mood={mood} size={72} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shape Safari — shape matching quiz                                  */
/* ------------------------------------------------------------------ */

function ShapeZone({ stars, addStar, onHome }) {
  const [question, setQuestion] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [confetti, setConfetti] = useState(false);
  const [mood, setMood] = useState("thinking");

  const newQuestion = useCallback(() => {
    const correct = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const options = pickOptions(SHAPES, correct, (s) => s, 3);
    setQuestion({ correct, options });
    setFeedback(null);
    setMood("thinking");
    setTimeout(() => speak(`Find the ${correct}`), 250);
  }, []);

  useEffect(() => {
    newQuestion();
  }, [newQuestion]);

  if (!question) return null;

  function handleAnswer(opt) {
    if (feedback) return;
    const isCorrect = opt === question.correct;
    setFeedback(opt);
    if (isCorrect) {
      setMood("excited");
      setConfetti(true);
      addStar();
      speak("Great job!");
      setTimeout(() => {
        setConfetti(false);
        newQuestion();
      }, 1400);
    } else {
      setMood("sad");
      speak("Look again!");
      setTimeout(() => setFeedback(null), 900);
    }
  }

  return (
    <div className="screen">
      <TopBar title="Shape Safari" accent="#FF9F45" stars={stars} onHome={onHome} />
      <div className="quiz-wrap">
        <Confetti show={confetti} />
        <button
          className="hear-btn"
          style={{ "--accent": "#FF9F45" }}
          onClick={() => speak(`Find the ${question.correct}`)}
        >
          <Volume2 size={20} /> Find: {question.correct}
        </button>
        <div className="options-row">
          {question.options.map((opt) => (
            <button
              key={opt}
              className={`shape-tile ${
                feedback === opt ? (opt === question.correct ? "correct" : "wrong") : ""
              }`}
              onClick={() => handleAnswer(opt)}
            >
              <ShapeIcon type={opt} fill="#FF9F45" size={70} />
            </button>
          ))}
        </div>
        <div className="mascot-row">
          <Mascot mood={mood} size={72} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Trace & Write — canvas letter/number tracing                        */
/* ------------------------------------------------------------------ */

function TraceZone({ stars, addStar, onHome }) {
  const [mode, setMode] = useState("letters");
  const items =
    mode === "letters"
      ? ALPHABET.map((a) => a.letter)
      : ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
  const [index, setIndex] = useState(0);
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const [mood, setMood] = useState("thinking");
  const [confetti, setConfetti] = useState(false);

  const drawGuide = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#E3DFF5";
    ctx.font = "bold 190px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(items[index], canvas.width / 2, canvas.height / 2 + 14);
  }, [items, index]);

  useEffect(() => {
    drawGuide();
    // eslint-disable-next-line
  }, [index, mode]);

  function getPos(e) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  }

  function startDraw(e) {
    e.preventDefault();
    drawingRef.current = true;
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  }
  function moveDraw(e) {
    if (!drawingRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getPos(e);
    ctx.strokeStyle = "#FF6FA5";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  function endDraw() {
    drawingRef.current = false;
  }

  function handleDone() {
    setMood("excited");
    setConfetti(true);
    addStar();
    speak(`Great tracing! ${items[index]}!`);
    setTimeout(() => {
      setConfetti(false);
      setMood("thinking");
      setIndex((i) => (i + 1) % items.length);
    }, 1200);
  }

  function handleNext() {
    setIndex((i) => (i + 1) % items.length);
  }
  function handlePrev() {
    setIndex((i) => (i - 1 + items.length) % items.length);
  }

  return (
    <div className="screen">
      <TopBar title="Trace & Write" accent="#FF8FB1" stars={stars} onHome={onHome} />
      <div className="mode-toggle">
        <button
          className={`toggle-btn ${mode === "letters" ? "active" : ""}`}
          style={{ "--accent": "#FF8FB1" }}
          onClick={() => {
            setMode("letters");
            setIndex(0);
          }}
        >
          ABC
        </button>
        <button
          className={`toggle-btn ${mode === "numbers" ? "active" : ""}`}
          style={{ "--accent": "#FF8FB1" }}
          onClick={() => {
            setMode("numbers");
            setIndex(0);
          }}
        >
          123
        </button>
      </div>
      <div className="trace-wrap">
        <Confetti show={confetti} />
        <button
          className="hear-btn"
          style={{ "--accent": "#FF8FB1" }}
          onClick={() => speak(items[index])}
        >
          <Volume2 size={20} /> Say it: {items[index]}
        </button>
        <canvas
          ref={canvasRef}
          width={280}
          height={280}
          className="trace-canvas"
          onPointerDown={startDraw}
          onPointerMove={moveDraw}
          onPointerUp={endDraw}
          onPointerLeave={endDraw}
        />
        <div className="trace-controls">
          <button className="round-btn" onClick={handlePrev} aria-label="Previous letter">
            <ArrowLeft size={20} />
          </button>
          <button className="round-btn" onClick={drawGuide} aria-label="Clear drawing">
            <RotateCcw size={20} />
          </button>
          <button className="done-btn" onClick={handleDone}>
            I'm done! ✓
          </button>
          <button className="round-btn" onClick={handleNext} aria-label="Next letter">
            <ArrowLeft size={20} style={{ transform: "rotate(180deg)" }} />
          </button>
        </div>
        <div className="mascot-row">
          <Mascot mood={mood} size={72} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Memory Match — flip-card pairs game                                 */
/* ------------------------------------------------------------------ */

function shuffleCards() {
  return shuffle(
    [...MATCH_EMOJIS, ...MATCH_EMOJIS].map((emoji, i) => ({
      id: `${emoji}-${i}`,
      emoji,
      flipped: false,
      matched: false,
    }))
  );
}

function MatchZone({ stars, addStar, onHome }) {
  const [cards, setCards] = useState(() => shuffleCards());
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [mood, setMood] = useState("happy");
  const [confetti, setConfetti] = useState(false);

  const allMatched = cards.every((c) => c.matched);

  useEffect(() => {
    if (allMatched) {
      setConfetti(true);
      setMood("excited");
      speak("You found them all! Amazing!");
      const t = setTimeout(() => setConfetti(false), 1600);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line
  }, [allMatched]);

  function handleFlip(idx) {
    if (busy || selected.length === 2) return;
    if (cards[idx].flipped || cards[idx].matched) return;
    const newCards = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const newSelected = [...selected, idx];
    setCards(newCards);
    setSelected(newSelected);
    if (newSelected.length === 2) {
      setBusy(true);
      const [i1, i2] = newSelected;
      if (newCards[i1].emoji === newCards[i2].emoji) {
        setMood("excited");
        addStar();
        speak("Match!");
        setTimeout(() => {
          setCards((cs) => cs.map((c, i) => (i === i1 || i === i2 ? { ...c, matched: true } : c)));
          setSelected([]);
          setBusy(false);
          setMood("happy");
        }, 500);
      } else {
        setMood("thinking");
        setTimeout(() => {
          setCards((cs) => cs.map((c, i) => (i === i1 || i === i2 ? { ...c, flipped: false } : c)));
          setSelected([]);
          setBusy(false);
        }, 800);
      }
    }
  }

  function handleReset() {
    setCards(shuffleCards());
    setSelected([]);
    setBusy(false);
    setMood("happy");
  }

  return (
    <div className="screen">
      <TopBar title="Memory Match" accent="#35B7C4" stars={stars} onHome={onHome} />
      <div className="quiz-wrap">
        <Confetti show={confetti} />
        <p className="quiz-instruction">Flip two cards to find a pair!</p>
        <div className="match-grid">
          {cards.map((c, idx) => (
            <button
              key={c.id}
              className={`match-card ${c.flipped || c.matched ? "flipped" : ""} ${
                c.matched ? "matched" : ""
              }`}
              onClick={() => handleFlip(idx)}
            >
              {c.flipped || c.matched ? c.emoji : "❓"}
            </button>
          ))}
        </div>
        {allMatched && (
          <button
            className="hear-btn"
            style={{ "--accent": "#35B7C4", marginTop: "16px" }}
            onClick={handleReset}
          >
            <RotateCcw size={18} /> Play Again
          </button>
        )}
        <div className="mascot-row">
          <Mascot mood={mood} size={72} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Opposites — vocabulary quiz                                         */
/* ------------------------------------------------------------------ */

function OppositesZone({ stars, addStar, onHome }) {
  const [question, setQuestion] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [confetti, setConfetti] = useState(false);
  const [mood, setMood] = useState("thinking");

  const newQuestion = useCallback(() => {
    const correct = OPPOSITES[Math.floor(Math.random() * OPPOSITES.length)];
    const pool = OPPOSITES.map((o) => o.opposite);
    const distractors = shuffle(pool.filter((p) => p !== correct.opposite)).slice(0, 2);
    const options = shuffle([correct.opposite, ...distractors]);
    setQuestion({ correct, options });
    setFeedback(null);
    setMood("thinking");
    setTimeout(() => speak(`What is the opposite of ${correct.word}?`), 250);
  }, []);

  useEffect(() => {
    newQuestion();
  }, [newQuestion]);

  if (!question) return null;

  function handleAnswer(opt) {
    if (feedback) return;
    const isCorrect = opt === question.correct.opposite;
    setFeedback(opt);
    if (isCorrect) {
      setMood("excited");
      setConfetti(true);
      addStar();
      speak("That's right!");
      setTimeout(() => {
        setConfetti(false);
        newQuestion();
      }, 1400);
    } else {
      setMood("sad");
      speak("Try again!");
      setTimeout(() => setFeedback(null), 900);
    }
  }

  return (
    <div className="screen">
      <TopBar title="Opposites" accent="#7C9CFF" stars={stars} onHome={onHome} />
      <div className="quiz-wrap">
        <Confetti show={confetti} />
        <div className="quiz-prompt-card" style={{ "--accent": "#7C9CFF" }}>
          <span className="quiz-emoji-big">{question.correct.emoji}</span>
          <button
            className="hear-btn"
            style={{ "--accent": "#7C9CFF" }}
            onClick={() => speak(`What is the opposite of ${question.correct.word}?`)}
          >
            <Volume2 size={20} /> Opposite of {question.correct.word}?
          </button>
        </div>
        <div className="options-row">
          {question.options.map((opt) => (
            <button
              key={opt}
              className={`word-tile ${
                feedback === opt
                  ? opt === question.correct.opposite
                    ? "correct"
                    : "wrong"
                  : ""
              }`}
              onClick={() => handleAnswer(opt)}
            >
              {opt}
            </button>
          ))}
        </div>
        <div className="mascot-row">
          <Mascot mood={mood} size={72} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* App root                                                            */
/* ------------------------------------------------------------------ */

export default function App() {
  const [screen, setScreen] = useState("home");
  const [stars, setStars] = useState(0);

  const addStar = () => setStars((s) => s + 1);
  const goHome = () => setScreen("home");

  return (
    <div className="app-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;700&family=Nunito:wght@600;800&display=swap');

        .app-root {
          --bg: #EAF6FF;
          --ink: #2B2250;
          font-family: 'Nunito', sans-serif;
          background: radial-gradient(circle at 15% 0%, #FFF9E3 0%, var(--bg) 45%);
          min-height: 100%;
          color: var(--ink);
          padding: 20px 16px 40px;
          box-sizing: border-box;
        }
        .app-root * { box-sizing: border-box; }
        h1, .home-title { font-family: 'Fredoka', sans-serif; }

        /* ---- Home ---- */
        .home-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          position: relative;
          max-width: 640px;
          margin: 0 auto;
        }
        .home-star { position: absolute; top: 0; right: 0; }
        .home-title {
          font-size: 34px;
          font-weight: 700;
          margin: 10px 0 2px;
          color: var(--ink);
        }
        .home-sub { margin: 0 0 22px; opacity: 0.75; font-weight: 600; }
        .module-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          width: 100%;
        }
        .module-card {
          --accent: #FF6B6B;
          background: #fff;
          border: none;
          border-radius: 24px;
          padding: 22px 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          box-shadow: 0 6px 0 color-mix(in srgb, var(--accent) 55%, #000 8%), 0 10px 18px rgba(43,34,80,0.12);
          border: 3px solid var(--accent);
          transition: transform 0.12s ease;
        }
        .module-card:active { transform: translateY(4px); box-shadow: 0 2px 0 var(--accent); }
        .module-emoji { font-size: 40px; }
        .module-label { font-family: 'Fredoka', sans-serif; font-size: 18px; font-weight: 700; color: var(--accent); margin-top: 4px; }
        .module-sub { font-size: 13px; opacity: 0.65; font-weight: 600; }

        /* ---- Top bar ---- */
        .screen { max-width: 640px; margin: 0 auto; }
        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 14px;
        }
        .topbar-title {
          font-family: 'Fredoka', sans-serif;
          font-size: 22px;
          font-weight: 700;
        }
        .round-btn {
          background: #fff;
          border: 2px solid #E3DFF5;
          border-radius: 50%;
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: var(--ink);
        }
        .star-pill {
          display: flex;
          align-items: center;
          gap: 5px;
          background: #fff;
          border-radius: 999px;
          padding: 6px 14px;
          font-weight: 800;
          box-shadow: 0 3px 0 #E9D9A0;
          border: 2px solid #FFE49A;
        }

        /* ---- Mode toggle ---- */
        .mode-toggle { display: flex; gap: 10px; justify-content: center; margin-bottom: 16px; }
        .toggle-btn {
          --accent: #FF6B6B;
          border: 2px solid var(--accent);
          background: #fff;
          color: var(--accent);
          font-weight: 800;
          font-family: 'Fredoka', sans-serif;
          padding: 8px 20px;
          border-radius: 999px;
          cursor: pointer;
        }
        .toggle-btn.active { background: var(--accent); color: #fff; }

        /* ---- Alphabet explore grid ---- */
        .letter-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
          gap: 10px;
        }
        .letter-tile {
          background: #fff;
          border: 2.5px solid #FFD3D3;
          border-radius: 16px;
          padding: 10px 4px;
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
          gap: 2px;
        }
        .letter-tile:active { background: #FFF1F1; transform: scale(0.96); }
        .letter-big { font-family: 'Fredoka', sans-serif; font-size: 26px; font-weight: 700; color: #FF6B6B; }
        .letter-emoji { font-size: 22px; }
        .letter-word { font-size: 11px; font-weight: 700; opacity: 0.7; }

        /* ---- Quiz shared ---- */
        .quiz-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          position: relative;
          padding-top: 6px;
        }
        .quiz-instruction { font-weight: 800; margin: 4px 0 14px; }
        .quiz-prompt-card, .count-card {
          --accent: #FF6B6B;
          background: #fff;
          border: 3px solid var(--accent);
          border-radius: 24px;
          padding: 22px 26px;
          margin-bottom: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
        }
        .quiz-emoji-big { font-size: 56px; }
        .count-card {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 8px;
          max-width: 320px;
        }
        .count-emoji { font-size: 30px; animation: pop 0.35s ease; }
        .hear-btn {
          --accent: #FF6B6B;
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--accent);
          color: #fff;
          border: none;
          font-family: 'Fredoka', sans-serif;
          font-weight: 700;
          font-size: 16px;
          padding: 10px 20px;
          border-radius: 999px;
          cursor: pointer;
          margin-bottom: 18px;
        }
        .options-row { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }
        .option-tile {
          width: 76px;
          height: 76px;
          border-radius: 20px;
          border: 3px solid #E3DFF5;
          background: #fff;
          font-family: 'Fredoka', sans-serif;
          font-size: 30px;
          font-weight: 700;
          color: var(--ink);
          cursor: pointer;
        }
        .option-tile.correct { background: #DFF6E6; border-color: #4CAF7D; color: #2E8B57; }
        .option-tile.wrong { background: #FFE3E3; border-color: #FF6B6B; color: #C0392B; animation: shake 0.4s ease; }
        .color-tile {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          border: 4px solid #fff;
          box-shadow: 0 0 0 3px #E3DFF5;
          cursor: pointer;
        }
        .color-tile.correct { box-shadow: 0 0 0 4px #4CAF7D; }
        .color-tile.wrong { box-shadow: 0 0 0 4px #FF6B6B; animation: shake 0.4s ease; }
        .shape-tile {
          width: 90px;
          height: 90px;
          border-radius: 18px;
          border: 3px solid #E3DFF5;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .shape-tile.correct { border-color: #4CAF7D; background: #DFF6E6; }
        .shape-tile.wrong { border-color: #FF6B6B; background: #FFE3E3; animation: shake 0.4s ease; }
        .mascot-row { margin-top: 22px; }
        .sunny-mascot { animation: float 3s ease-in-out infinite; }

        /* ---- Trace & Write ---- */
        .trace-wrap { display: flex; flex-direction: column; align-items: center; text-align: center; position: relative; }
        .trace-canvas {
          background: #fff;
          border: 3px solid #FFD3E6;
          border-radius: 24px;
          touch-action: none;
          cursor: crosshair;
          margin-bottom: 14px;
          max-width: 100%;
        }
        .trace-controls { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; flex-wrap: wrap; justify-content: center; }
        .done-btn {
          background: #FF8FB1;
          color: #fff;
          border: none;
          font-family: 'Fredoka', sans-serif;
          font-weight: 700;
          font-size: 15px;
          padding: 11px 20px;
          border-radius: 999px;
          cursor: pointer;
        }

        /* ---- Memory Match ---- */
        .match-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
          max-width: 340px;
          margin: 0 auto 6px;
        }
        .match-card {
          aspect-ratio: 1;
          border-radius: 14px;
          border: 3px solid #BEE7EC;
          background: #EAFBFD;
          font-size: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .match-card.flipped { background: #fff; border-color: #35B7C4; }
        .match-card.matched { background: #DFF6E6; border-color: #4CAF7D; opacity: 0.85; }

        /* ---- Opposites word tiles ---- */
        .word-tile {
          min-width: 96px;
          padding: 16px 18px;
          border-radius: 18px;
          border: 3px solid #E3DFF5;
          background: #fff;
          font-family: 'Fredoka', sans-serif;
          font-size: 18px;
          font-weight: 700;
          color: var(--ink);
          cursor: pointer;
        }
        .word-tile.correct { background: #DFF6E6; border-color: #4CAF7D; color: #2E8B57; }
        .word-tile.wrong { background: #FFE3E3; border-color: #FF6B6B; color: #C0392B; animation: shake 0.4s ease; }

        /* ---- Confetti ---- */
        .confetti-layer { position: absolute; inset: -20px 0 auto 0; height: 160px; pointer-events: none; overflow: visible; }
        .confetti-piece { position: absolute; top: -20px; animation: fall 1.1s ease-in forwards; }

        @keyframes fall { to { transform: translateY(220px) rotate(200deg); opacity: 0; } }
        @keyframes pop { from { transform: scale(0); } to { transform: scale(1); } }
        @keyframes shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }

        @media (prefers-reduced-motion: reduce) {
          .sunny-mascot, .count-emoji, .confetti-piece { animation: none !important; }
        }
      `}</style>

      {screen === "home" && <HomeScreen stars={stars} onSelect={setScreen} />}
      {screen === "alphabet" && (
        <AlphabetZone stars={stars} addStar={addStar} onHome={goHome} />
      )}
      {screen === "numbers" && (
        <NumberZone stars={stars} addStar={addStar} onHome={goHome} />
      )}
      {screen === "colors" && (
        <ColorZone stars={stars} addStar={addStar} onHome={goHome} />
      )}
      {screen === "shapes" && (
        <ShapeZone stars={stars} addStar={addStar} onHome={goHome} />
      )}
      {screen === "trace" && (
        <TraceZone stars={stars} addStar={addStar} onHome={goHome} />
      )}
      {screen === "match" && (
        <MatchZone stars={stars} addStar={addStar} onHome={goHome} />
      )}
      {screen === "opposites" && (
        <OppositesZone stars={stars} addStar={addStar} onHome={goHome} />
      )}
    </div>
  );
}
