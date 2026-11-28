import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCheck, Heart, MessageCircleHeart } from 'lucide-react';
import type { ChatChoiceOption, ChatStepItem } from '../data/surpriseConfig';
import { SoftHeart } from './RomanticIllustrations';

interface RenderedBubble {
  id: string;
  sender: 'partner' | 'me';
  text: string;
  time: string;
}

interface ChatSceneProps {
  heading: string;
  subtitle: string;
  partnerName: string;
  partnerStatus: string;
  openingMessage: string;
  endingMessage: string;
  autoRedirectSeconds: number;
  nextButtonLabel: string;
  steps: ChatStepItem[];
  onNextScene: () => void;
}

export function ChatScene({
  heading,
  subtitle,
  partnerName,
  partnerStatus,
  openingMessage,
  endingMessage,
  autoRedirectSeconds,
  nextButtonLabel,
  steps,
  onNextScene,
}: ChatSceneProps) {
  const [bubbles, setBubbles] = useState<RenderedBubble[]>(() => {
    const initial: RenderedBubble[] = [
      {
        id: 'opening',
        sender: 'partner',
        text: openingMessage,
        time: steps[0]?.time || '20:10',
      },
    ];
    if (steps[0]) {
      initial.push({
        id: `prompt-${steps[0].id}`,
        sender: 'partner',
        text: steps[0].prompt,
        time: steps[0].time,
      });
    }
    return initial;
  });

  const [stepIndex, setStepIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [isCompleted, setIsCompleted] = useState(steps.length === 0);
  const [countdown, setCountdown] = useState<number | null>(null);

  const timersRef = useRef<number[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const onNextSceneRef = useRef(onNextScene);
  onNextSceneRef.current = onNextScene;

  // Cleanup pending timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Auto-scroll smoothly whenever messages or typing state changes
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [bubbles.length, isTyping, isCompleted]);

  // 5-second countdown & auto-redirect once all chat steps finish
  useEffect(() => {
    if (!isCompleted) return;
    const totalSec = Math.max(1, autoRedirectSeconds || 5);
    setCountdown(totalSec);

    const interval = window.setInterval(() => {
      setCountdown((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isCompleted, autoRedirectSeconds]);

  useEffect(() => {
    if (isCompleted && countdown === 0) {
      onNextSceneRef.current();
    }
  }, [isCompleted, countdown]);

  const handleSelectChoice = (choice: ChatChoiceOption) => {
    const currentStep = steps[stepIndex];
    if (!currentStep || isTyping || isCompleted) return;

    setIsTyping(true);

    // 1. Add user's selected bubble immediately
    setBubbles((prev) => [
      ...prev,
      {
        id: `me-${currentStep.id}-${choice.id}-${Date.now()}`,
        sender: 'me',
        text: choice.label,
        time: currentStep.time,
      },
    ]);

    const t1 = window.setTimeout(() => {
      // 2. Partner replies to the chosen option
      setBubbles((prev) => [
        ...prev,
        {
          id: `reply-${currentStep.id}-${choice.id}-${Date.now()}`,
          sender: 'partner',
          text: choice.reply,
          time: currentStep.time,
        },
      ]);

      const nextIdx = stepIndex + 1;
      if (nextIdx < steps.length) {
        // 3a. Show next question prompt after short beat
        const t2 = window.setTimeout(() => {
          const nextStep = steps[nextIdx];
          setBubbles((prev) => [
            ...prev,
            {
              id: `prompt-${nextStep.id}-${Date.now()}`,
              sender: 'partner',
              text: nextStep.prompt,
              time: nextStep.time,
            },
          ]);
          setStepIndex(nextIdx);
          setIsTyping(false);
        }, 520);
        timersRef.current.push(t2);
      } else {
        // 3b. All configured steps completed -> show unified ending & start 5s timer
        const t2 = window.setTimeout(() => {
          setBubbles((prev) => [
            ...prev,
            {
              id: `ending-${Date.now()}`,
              sender: 'partner',
              text: endingMessage,
              time: currentStep.time,
            },
          ]);
          setIsTyping(false);
          setIsCompleted(true);
        }, 550);
        timersRef.current.push(t2);
      }
    }, 600);

    timersRef.current.push(t1);
  };

  const activeStep = steps[stepIndex];
  const cleanHeading = heading.replace(/\s*♡\s*$/u, '');
  const answeredCount = isCompleted ? steps.length : stepIndex;

  return (
    <section
      data-scene="chat"
      className="animate-scene-in relative z-10 flex min-h-[calc(100dvh-76px)] flex-col items-center justify-center px-3.5 pb-6 pt-1 sm:px-6 lg:px-8"
    >
      <div className="w-full max-w-xl md:max-w-2xl mx-auto flex flex-col items-center">
        {/* Heading */}
        <div className="text-center mb-3.5 sm:mb-5">
          <h1 className="inline-flex items-center justify-center gap-2 font-script text-4xl sm:text-5xl font-bold text-[#80536c] tracking-wide">
            <span>{cleanHeading}</span>
            <SoftHeart className="w-6 h-6 sm:w-7 sm:h-7 text-[#d974a6] shrink-0" />
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#957e9c]">{subtitle}</p>
        </div>

        {/* LINE-Style Pastel Chat Frame */}
        <div className="w-full glass-panel rounded-3xl overflow-hidden shadow-[0_22px_50px_-16px_rgba(128,83,108,0.28)]">
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-white/85 border-b border-[#80536c]/10">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#f8d9ea] to-[#e7ddfc] text-[#80536c] border border-white shadow-sm">
                <Heart className="w-5 h-5 fill-[#f3a7cc] text-[#d974a6]" aria-hidden="true" />
              </div>
              <div className="text-left">
                <h2 className="text-sm sm:text-base font-semibold text-[#80536c]">
                  {partnerName}
                </h2>
                <p className="text-xs text-[#957e9c]">{partnerStatus}</p>
              </div>
            </div>

            <span className="text-xs font-medium text-[#957e9c] tabular-nums">
              {answeredCount} / {steps.length} ข้อ
            </span>
          </div>

          {/* Messages Body */}
          <div
            className="h-[clamp(240px,40dvh,390px)] overflow-y-auto px-3.5 py-4 sm:px-4 space-y-3"
            style={{
              background:
                'linear-gradient(180deg, rgba(246, 238, 253, 0.72) 0%, rgba(253, 238, 246, 0.78) 100%)',
            }}
          >
            {bubbles.map((msg) => {
              const isMe = msg.sender === 'me';
              return (
                <div
                  key={msg.id}
                  className={`animate-card-in flex items-end gap-2 ${
                    isMe ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {!isMe && (
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#e072a8] shadow-sm border border-[#f8d9ea]"
                      aria-hidden="true"
                    >
                      <MessageCircleHeart className="w-4 h-4" />
                    </div>
                  )}

                  {isMe && (
                    <div className="flex flex-col items-end text-[10px] text-[#957e9c] leading-tight shrink-0 pb-0.5">
                      <span className="inline-flex items-center gap-0.5 text-[#c77ca4]">
                        <CheckCheck className="w-3 h-3" aria-hidden="true" />
                        อ่านแล้ว
                      </span>
                      <span className="tabular-nums">{msg.time}</span>
                    </div>
                  )}

                  <div
                    className={`max-w-[76%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                      isMe
                        ? 'rounded-br-sm bg-gradient-to-br from-[#f6b1d3] to-[#ea88ba] text-white'
                        : 'rounded-bl-sm bg-white/95 text-[#80536c] border border-[#f8d9ea]/80'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {!isMe && (
                    <span className="text-[10px] text-[#957e9c] tabular-nums shrink-0 pb-0.5">
                      {msg.time}
                    </span>
                  )}
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-end gap-2 justify-start" aria-live="polite" aria-label="กำลังพิมพ์">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#e072a8] shadow-sm border border-[#f8d9ea]"
                  aria-hidden="true"
                >
                  <MessageCircleHeart className="w-4 h-4" />
                </div>
                <div className="rounded-2xl rounded-bl-sm bg-white/90 px-4 py-2.5 border border-[#f8d9ea]/80 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#c9a3bd] animate-bounce" />
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#c9a3bd] animate-bounce"
                    style={{ animationDelay: '150ms' }}
                  />
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#c9a3bd] animate-bounce"
                    style={{ animationDelay: '300ms' }}
                  />
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* 3-Choice Interactive Reply Panel OR 5s Auto-Redirect Bar */}
          <div className="p-4 bg-white/88 border-t border-[#80536c]/10">
            {!isCompleted && activeStep ? (
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#957e9c] text-center">
                  เลือกคำตอบของเธอ (ข้อที่ {stepIndex + 1} / {steps.length})
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {activeStep.choices.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={isTyping}
                      onClick={() => handleSelectChoice(choice)}
                      className="w-full min-h-[44px] rounded-2xl bg-gradient-to-r from-[#fff6fa] to-[#f8eefe] px-4 py-2.5 text-sm font-medium text-[#80536c] border border-[#f3cde0] shadow-xs transition hover:from-[#fde3f0] hover:to-[#efe3fc] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea7cb4]"
                    >
                      {choice.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <p role="status" className="text-xs sm:text-sm font-medium text-[#80536c] tabular-nums">
                  กำลังพาไปหน้าความทรงจำในอีก {countdown ?? autoRedirectSeconds} วินาที...
                </p>
                <button
                  type="button"
                  onClick={onNextScene}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f3a7cc] to-[#ea7cb4] px-5 text-xs sm:text-sm font-medium text-white shadow-sm hover:brightness-105 transition cursor-pointer whitespace-nowrap"
                >
                  <span>{nextButtonLabel.replace(/\s*→\s*$/u, '')}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
