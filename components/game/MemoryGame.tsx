"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/hooks";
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
  const prefersReduced = useReducedMotion();
  const [cards, setCards] = useState<CardData[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [mismatchPair, setMismatchPair] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [bestMoves, setBestMoves] = useState<number | null>(null);
  const [isWon, setIsWon] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [gameId, setGameId] = useState(0);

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
    setMismatchPair([]);
    setMoves(0);
    setMatches(0);
    setIsWon(false);
    setIsLocked(false);
    setGameId((id) => id + 1);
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
        setMismatchPair([firstIndex, secondIndex]);
        flipTimeoutRef.current = setTimeout(() => {
          setCards((prev) =>
            prev.map((c, idx) =>
              idx === firstIndex || idx === secondIndex
                ? { ...c, isFlipped: false }
                : c
            )
          );
          setFlippedIndices([]);
          setMismatchPair([]);
          setIsLocked(false);
          flipTimeoutRef.current = null;
        }, 780);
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
              initial={{ opacity: 0, scale: 0.9, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="bg-accent/15 border border-accent/40 text-accent px-6 py-3 rounded-2xl mb-6 inline-block shadow-[0_0_25px_rgb(var(--accent)/0.2)]"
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
              whileHover={prefersReduced ? undefined : { scale: 1.04 }}
              whileTap={prefersReduced ? undefined : { scale: 0.96 }}
              onClick={initializeGame}
              className="px-6 py-2.5 bg-accent text-inverseText rounded-full text-sm font-bold transition-shadow shadow-lg shadow-accent/20 inline-flex items-center gap-2"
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

        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5 md:gap-4 max-w-md mx-auto">
          {cards.map((card, index) => {
            const isMismatched = mismatchPair.includes(index);
            const isRevealed = card.isFlipped || card.isMatched;

            return (
              <motion.button
                key={`${gameId}-${card.id}`}
                type="button"
                onClick={() => handleCardClick(index)}
                disabled={card.isMatched}
                initial={
                  prefersReduced ? false : { opacity: 0, y: 18, scale: 0.9 }
                }
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        opacity: 1,
                        y: 0,
                        scale: card.isMatched ? [1, 1.09, 1] : 1,
                        x: isMismatched ? [0, -6, 6, -4, 4, 0] : 0,
                      }
                }
                transition={
                  card.isMatched
                    ? { duration: 0.38, ease: "easeOut" }
                    : isMismatched
                      ? { duration: 0.35, ease: "easeInOut" }
                      : {
                          type: "spring",
                          stiffness: 260,
                          damping: 22,
                          delay: index * 0.022,
                        }
                }
                whileHover={
                  prefersReduced || isRevealed
                    ? undefined
                    : { y: -4, scale: 1.04 }
                }
                whileTap={
                  prefersReduced || isRevealed ? undefined : { scale: 0.94 }
                }
                aria-label={
                  isRevealed
                    ? `${card.name}${card.isMatched ? " (matched)" : ""}`
                    : `Hidden card ${index + 1}`
                }
                className="group relative w-full aspect-square [perspective:1100px] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-2xl"
              >
                <motion.div
                  className="w-full h-full relative [transform-style:preserve-3d] cursor-pointer"
                  animate={{
                    rotateY: isRevealed ? 180 : 0,
                    scale: isRevealed && !card.isMatched ? [1, 1.05, 1] : 1,
                  }}
                  transition={
                    prefersReduced
                      ? { duration: 0.15 }
                      : {
                          rotateY: {
                            type: "spring",
                            stiffness: 220,
                            damping: 21,
                            mass: 0.85,
                          },
                          scale: { duration: 0.32, ease: "easeOut" },
                        }
                  }
                >
                  {/* Card Back (hidden face) */}
                  <div className="absolute inset-0 [backface-visibility:hidden] rounded-2xl bg-gradient-to-br from-card/90 via-card/70 to-card/90 backdrop-blur-md border border-surfaceBorder/15 group-hover:border-accent/50 group-hover:shadow-[0_10px_24px_-6px_rgb(var(--accent)/0.28)] transition-all duration-300 flex items-center justify-center overflow-hidden shadow-lg">
                    <div
                      className="absolute inset-0 opacity-20 group-hover:opacity-40 transition-opacity duration-300 pointer-events-none"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle at 1px 1px, rgb(var(--accent) / 0.35) 1px, transparent 0)",
                        backgroundSize: "12px 12px",
                      }}
                    />
                    <span className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-surfaceBorder/5 border border-surfaceBorder/10 group-hover:border-accent/35 group-hover:bg-accent/10 flex items-center justify-center transition-all duration-300">
                      <i
                        className="fas fa-code text-sm sm:text-base text-muted/70 group-hover:text-accent transition-colors duration-300"
                        aria-hidden="true"
                      />
                    </span>
                  </div>

                  {/* Card Front (tech icon) */}
                  <div
                    className={`absolute inset-0 [backface-visibility:hidden] backdrop-blur-md rounded-2xl flex flex-col items-center justify-center gap-1.5 [transform:rotateY(180deg)] border transition-all duration-300 overflow-hidden ${
                      card.isMatched
                        ? "bg-accent/15 border-accent/60 shadow-[0_0_24px_rgb(var(--accent)/0.3)]"
                        : isMismatched
                          ? "bg-rose-500/10 border-rose-500/60 shadow-[0_0_20px_rgba(244,63,94,0.25)]"
                          : "bg-card/95 border-surfaceBorder/25 shadow-xl"
                    }`}
                  >
                    {card.isMatched && (
                      <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-accent text-inverseText flex items-center justify-center text-[8px]">
                        <i className="fas fa-check" aria-hidden="true" />
                      </span>
                    )}
                    <i
                      className={`${card.icon} text-2xl sm:text-3xl ${card.color} drop-shadow-sm`}
                      aria-hidden="true"
                    />
                    <span className="text-[10px] font-mono text-muted leading-none hidden sm:block">
                      {card.name}
                    </span>
                  </div>
                </motion.div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
