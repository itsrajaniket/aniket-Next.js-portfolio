"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import AnimatedTitle from "@/components/animations/AnimatedTitle";

const BASE_CARDS = [
  { name: "React", icon: "fa-brands fa-react", color: "text-cyan-400" },
  { name: "Next.js", icon: "fas fa-n", color: "text-main" },
  { name: "Node.js", icon: "fa-brands fa-node-js", color: "text-green-500" },
  { name: "TypeScript", icon: "fas fa-file-code", color: "text-blue-400" },
  { name: "Python", icon: "fa-brands fa-python", color: "text-yellow-400" },
  { name: "Tailwind", icon: "fas fa-wind", color: "text-teal-400" },
  { name: "MongoDB", icon: "fas fa-leaf", color: "text-emerald-500" },
  { name: "GitHub", icon: "fa-brands fa-github", color: "text-main" },
];

const BEST_SCORE_KEY = "memory-game-best-moves";

interface CardData {
  id: number;
  name: string;
  icon: string;
  color: string;
  isFlipped: boolean;
  isMatched: boolean;
}

function shuffleCards(): CardData[] {
  const deck = [...BASE_CARDS, ...BASE_CARDS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.map((card, index) => ({
    ...card,
    id: index,
    isFlipped: false,
    isMatched: false,
  }));
}

export default function MemoryGame() {
  const [cards, setCards] = useState<CardData[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [bestMoves, setBestMoves] = useState<number | null>(null);
  const [isWon, setIsWon] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const flipTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const playSound = useCallback(
    (type: "flip" | "match" | "error" | "win") => {
      if (isMuted || typeof window === "undefined") return;
      try {
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioContextClass) return;

        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
          audioCtxRef.current = new AudioContextClass();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          void ctx.resume();
        }

        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        if (type === "flip") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(300, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.05);
          gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
          osc.start();
          osc.stop(ctx.currentTime + 0.05);
        } else if (type === "match") {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(440, ctx.currentTime);
          osc.frequency.setValueAtTime(660, ctx.currentTime + 0.09);
          gainNode.gain.setValueAtTime(0.09, ctx.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.2);
          osc.start();
          osc.stop(ctx.currentTime + 0.2);
        } else if (type === "error") {
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(280, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.14);
          gainNode.gain.setValueAtTime(0.06, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.14);
          osc.start();
          osc.stop(ctx.currentTime + 0.14);
        } else if (type === "win") {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(440, ctx.currentTime);
          osc.frequency.setValueAtTime(554, ctx.currentTime + 0.1);
          osc.frequency.setValueAtTime(659, ctx.currentTime + 0.2);
          osc.frequency.setValueAtTime(880, ctx.currentTime + 0.3);
          gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.45);
          osc.start();
          osc.stop(ctx.currentTime + 0.45);
        }
      } catch {
        // Ignore audio errors on restricted browsers
      }
    },
    [isMuted]
  );

  const initializeGame = useCallback(() => {
    if (flipTimeoutRef.current) {
      clearTimeout(flipTimeoutRef.current);
      flipTimeoutRef.current = null;
    }
    setCards(shuffleCards());
    setFlippedIndices([]);
    setMoves(0);
    setMatches(0);
    setIsWon(false);
    setIsLocked(false);
  }, []);

  useEffect(() => {
    initializeGame();
    try {
      const saved = localStorage.getItem(BEST_SCORE_KEY);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!Number.isNaN(parsed) && parsed > 0) setBestMoves(parsed);
      }
    } catch {
      // Ignore storage errors
    }

    return () => {
      if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close();
      }
    };
  }, [initializeGame]);

  const handleCardClick = (index: number) => {
    if (
      isLocked ||
      cards[index].isFlipped ||
      cards[index].isMatched ||
      flippedIndices.length === 2
    ) {
      return;
    }

    const newFlippedIndices = [...flippedIndices, index];
    setFlippedIndices(newFlippedIndices);

    const nextCards = cards.map((c, idx) =>
      idx === index ? { ...c, isFlipped: true } : c
    );
    setCards(nextCards);
    playSound("flip");

    if (newFlippedIndices.length === 2) {
      setIsLocked(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const [firstIndex, secondIndex] = newFlippedIndices;

      if (nextCards[firstIndex].name === nextCards[secondIndex].name) {
        playSound("match");
        const matchedCards = nextCards.map((c, idx) =>
          idx === firstIndex || idx === secondIndex ? { ...c, isMatched: true } : c
        );
        const nextMatches = matches + 1;
        setCards(matchedCards);
        setFlippedIndices([]);
        setMatches(nextMatches);
        setIsLocked(false);

        if (nextMatches === BASE_CARDS.length) {
          playSound("win");
          setIsWon(true);
          if (bestMoves === null || nextMoves < bestMoves) {
            setBestMoves(nextMoves);
            try {
              localStorage.setItem(BEST_SCORE_KEY, String(nextMoves));
            } catch {
              // Ignore storage errors
            }
          }
        }
      } else {
        playSound("error");
        flipTimeoutRef.current = setTimeout(() => {
          setCards((prev) =>
            prev.map((c, idx) =>
              idx === firstIndex || idx === secondIndex
                ? { ...c, isFlipped: false }
                : c
            )
          );
          setFlippedIndices([]);
          setIsLocked(false);
          flipTimeoutRef.current = null;
        }, 850);
      }
    }
  };

  return (
    <section
      id="play"
      className="py-20 relative overflow-hidden bg-section-work"
      aria-label="Tech Stack Memory Game"
    >
      <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/15 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/15 rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-4xl">
        <div className="text-center mb-10">
          <span className="text-accent font-mono tracking-widest uppercase text-sm mb-4 block">
            Mini-Game · Interactive Break
          </span>
          <AnimatedTitle
            text1="Take a Break &"
            text2="Play"
            className="text-3xl md:text-5xl justify-center mb-4"
          />
          <p className="text-muted text-base sm:text-lg mb-6">
            Match all {BASE_CARDS.length} tech stack pairs before you reach out.
          </p>

          {/* Stats pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-6 text-xs font-mono">
            <span className="glass px-4 py-2 rounded-full border border-surfaceBorder/15 text-muted">
              Moves: <strong className="text-main">{moves}</strong>
            </span>
            <span className="glass px-4 py-2 rounded-full border border-surfaceBorder/15 text-muted">
              Pairs:{" "}
              <strong className="text-accent">
                {matches}/{BASE_CARDS.length}
              </strong>
            </span>
            {bestMoves !== null && (
              <span className="glass px-4 py-2 rounded-full border border-accent/25 text-muted">
                Best: <strong className="text-accent">{bestMoves}</strong>
              </span>
            )}
          </div>

          {isWon && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-accent/15 border border-accent/40 text-accent px-6 py-3 rounded-2xl mb-6 inline-block"
            >
              <p className="text-base sm:text-lg font-bold">
                Cleared in {moves} moves!
              </p>
            </motion.div>
          )}

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={initializeGame}
              className="px-6 py-2.5 bg-accent text-inverseText rounded-full text-sm font-bold transition-all shadow-lg shadow-accent/20 inline-flex items-center gap-2"
            >
              <i className="fas fa-redo text-xs" aria-hidden="true" />
              Restart Game
            </motion.button>
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? "Unmute game sounds" : "Mute game sounds"}
              aria-pressed={isMuted}
              className="px-4 py-2.5 glass border border-surfaceBorder/15 hover:border-accent/40 text-muted hover:text-accent rounded-full text-sm font-semibold transition-colors inline-flex items-center gap-2"
            >
              <i
                className={`fas ${isMuted ? "fa-volume-mute" : "fa-volume-up"} text-xs`}
                aria-hidden="true"
              />
              {isMuted ? "Muted" : "Sound On"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3 md:gap-4 max-w-md mx-auto">
          {cards.map((card, index) => (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardClick(index)}
              disabled={card.isMatched}
              aria-label={
                card.isFlipped || card.isMatched
                  ? `${card.name}${card.isMatched ? " (matched)" : ""}`
                  : `Hidden card ${index + 1}`
              }
              className="relative w-full aspect-square [perspective:1000px] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xl"
            >
              <motion.div
                className="w-full h-full relative [transform-style:preserve-3d] cursor-pointer"
                animate={{ rotateY: card.isFlipped ? 180 : 0 }}
                transition={{ duration: 0.5, type: "spring", stiffness: 260, damping: 22 }}
              >
                {/* Card Back (hidden face) */}
                <div className="absolute inset-0 [backface-visibility:hidden] bg-card/80 backdrop-blur-md border border-surfaceBorder/15 rounded-xl shadow-lg flex items-center justify-center hover:border-accent/50 transition-colors">
                  <i
                    className="fas fa-question text-xl sm:text-2xl text-muted/60"
                    aria-hidden="true"
                  />
                </div>

                {/* Card Front (tech icon) */}
                <div
                  className={`absolute inset-0 [backface-visibility:hidden] backdrop-blur-md rounded-xl flex flex-col items-center justify-center gap-1 [transform:rotateY(180deg)] border transition-colors ${
                    card.isMatched
                      ? "bg-accent/10 border-accent/60 shadow-[0_0_20px_rgba(var(--accent),0.25)]"
                      : "bg-card/90 border-surfaceBorder/25 shadow-lg"
                  }`}
                >
                  <i
                    className={`${card.icon} text-2xl sm:text-3xl ${card.color}`}
                    aria-hidden="true"
                  />
                  <span className="text-[10px] font-mono text-muted leading-none hidden sm:block">
                    {card.name}
                  </span>
                </div>
              </motion.div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
