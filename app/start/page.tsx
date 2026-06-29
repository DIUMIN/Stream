import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

function CameraIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 10l4.5-3v10L15 14M3 7h12v10H3z" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
function ArrowIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export default function StartPage() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden p-4 sm:p-6">
      <div className="bg-aurora" />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col px-2 py-4 sm:px-6 sm:py-8">
        <header className="mb-10">
          <Logo />
        </header>

        <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2 sm:grid-rows-2">
          {/* Создать — акцентная бирюзовая */}
          <Link
            href="/room/new"
            className="card-teal group glow-teal flex flex-col justify-between rounded-[var(--radius-lg)] p-7 transition-transform hover:-translate-y-0.5"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgba(47,224,200,0.18)] text-[var(--teal)]">
              <CameraIcon />
            </span>
            <span className="mt-10 text-[22px] font-medium leading-tight text-[var(--text)]">
              Создать видео-
              <br />
              презентацию
            </span>
          </Link>

          {/* Запланировать */}
          <Link
            href="/schedule"
            className="glass group flex flex-col justify-between p-7 transition-transform hover:-translate-y-0.5"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface-strong)] text-[#f0c674]">
              <ClockIcon />
            </span>
            <span className="mt-10 text-[22px] font-medium leading-tight text-[var(--text)]">
              Запланировать
              <br />
              видео-презентацию
            </span>
          </Link>

          {/* Присоединиться */}
          <Link
            href="/"
            className="glass group flex flex-col justify-between p-7 transition-transform hover:-translate-y-0.5"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface-strong)] text-[#bcd4ff]">
              <ArrowIcon />
            </span>
            <span className="mt-10 text-[22px] font-medium leading-tight text-[var(--text)]">
              Присоединиться к видео-
              <br />
              презентации
            </span>
          </Link>

          {/* Войти — текстовый блок */}
          <div className="flex flex-col justify-center p-2 sm:p-4">
            <p className="text-[26px] font-medium leading-snug text-[var(--text)]">
              Войдите, чтобы
              <br />
              управлять показами
              <br />
              <span className="text-[var(--text-muted)]">и отслеживать этапы по клиентам</span>
            </p>
            <div>
              <Link
                href="/login"
                className="mt-6 inline-flex rounded-full border border-[var(--border-strong)] bg-[var(--surface-strong)] px-5 py-2.5 text-[14px] font-medium text-[var(--text)] transition-colors hover:bg-[rgba(255,255,255,0.12)]"
              >
                Войти как сотрудник
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
