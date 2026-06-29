"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";

function Bubble({
  children,
  className = "",
  tone = "glass",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "glass" | "teal" | "blue";
}) {
  const toneCls =
    tone === "teal"
      ? "card-teal text-[var(--teal)]"
      : tone === "blue"
        ? "border border-[rgba(47,123,255,0.4)] bg-[rgba(47,123,255,0.16)] text-[#bcd4ff]"
        : "glass-soft text-[var(--text-muted)]";
  return (
    <div
      className={`absolute float-soft select-none rounded-full px-3.5 py-2 text-[13px] leading-tight ${toneCls} ${className}`}
    >
      {children}
    </div>
  );
}

function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`absolute text-[var(--text-dim)] ${className}`}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 0c.6 6 5.4 10.8 11.4 11.4C17.4 12 12.6 16.8 12 22.8 11.4 16.8 6.6 12 .6 11.4 6.6 10.8 11.4 6 12 0z" />
    </svg>
  );
}

export default function Home() {
  const router = useRouter();
  const [code, setCode] = useState("");

  function join() {
    const c = code.trim();
    if (c) router.push(`/join/${encodeURIComponent(c)}`);
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden p-4 sm:p-6">
      <div className="bg-aurora" />

      <div className="glass relative z-10 flex min-h-[calc(100vh-2rem)] flex-col rounded-[var(--radius-lg)] px-6 py-6 sm:px-10 sm:py-8">
        {/* Хедер */}
        <header className="flex items-center justify-between">
          <Logo />
        </header>

        {/* Центр */}
        <div className="relative flex flex-1 flex-col items-center justify-center">
          {/* Плавающие бабблы */}
          <Bubble className="left-[6%] top-[18%]">легко обсуждайте детали</Bubble>
          <Bubble className="left-[2%] top-[42%]">не нужно регистрироваться</Bubble>
          <Bubble tone="teal" className="left-[12%] top-[56%]">Клиент</Bubble>
          <Bubble className="left-1/2 top-[6%] -translate-x-1/2">
            <span className="inline-flex items-center gap-2">
              <span className="text-[var(--teal)]">●</span>3 000 человек по всей стране уже с нами!
            </span>
          </Bubble>
          <Bubble className="right-[10%] top-[14%]">комфортное изучение преимуществ недвижимости</Bubble>
          <Bubble className="right-[16%] top-[28%]">не нужно скачивать</Bubble>
          <Bubble tone="blue" className="right-[18%] bottom-[30%]">Менеджер</Bubble>
          <Bubble className="right-[8%] bottom-[16%]">быстрый запуск интерактивного проекта</Bubble>

          <Sparkle className="left-[8%] top-[10%]" />
          <Sparkle className="left-[20%] bottom-[20%] h-6 w-6" />
          <Sparkle className="right-[6%] top-[46%]" />
          <Sparkle className="right-[24%] bottom-[10%] h-3 w-3" />

          {/* Заголовок */}
          <h1 className="text-center text-[40px] font-semibold leading-[1.05] tracking-tight sm:text-[58px]">
            Онлайн-показы
            <br />
            недвижимости
            <br />
            <span className="bg-gradient-to-r from-[#5ff3df] via-[#2fe0c8] to-[#2f7bff] bg-clip-text font-bold uppercase text-transparent">
              в один клик
            </span>
          </h1>

          {/* Поле подключения */}
          <div className="mt-10 flex w-full max-w-md items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-strong)] p-1.5 backdrop-blur-xl">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && join()}
              placeholder="Код или ссылка встречи"
              className="flex-1 bg-transparent px-4 text-[15px] text-[var(--text)] placeholder:text-[var(--text-dim)] focus:outline-none"
            />
            <button
              onClick={join}
              className="btn-accent glow-teal rounded-full px-6 py-2.5 text-[15px] font-medium"
            >
              Присоединиться
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
