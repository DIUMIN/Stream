"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const router = useRouter();
  const [code, setCode] = useState("");

  function joinRoom() {
    const c = code.trim();
    if (c) router.push(`/join/${encodeURIComponent(c)}`);
  }

  return (
    <main className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Teach<span className="text-indigo-400">Stream</span>
          </h1>
          <p className="mt-2 text-gray-400 text-sm">
            Платформа для онлайн-уроков
          </p>
        </div>

        {/* Join room */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
          <h2 className="text-white font-semibold mb-4">Войти в урок</h2>
          <div className="flex gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && joinRoom()}
              placeholder="Код комнаты"
              className="flex-1 bg-gray-800 text-white placeholder-gray-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={joinRoom}
              className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-5 py-3 text-sm font-medium transition-colors"
            >
              Войти
            </button>
          </div>
        </div>

        {/* Teacher login */}
        <div className="text-center">
          <button
            onClick={() => router.push("/login")}
            className="text-gray-400 hover:text-white text-sm transition-colors underline underline-offset-4"
          >
            Я учитель — войти в кабинет
          </button>
        </div>
      </div>
    </main>
  );
}
