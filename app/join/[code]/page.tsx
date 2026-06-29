"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";

export default function JoinPage() {
  const router = useRouter();
  const params = useParams();
  const code = params.code as string;
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    setLoading(true);
    // Store name in sessionStorage so the student room page can read it
    sessionStorage.setItem("student_name", n);
    router.push(`/room/${code}/student`);
  }

  return (
    <main className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">
            Teach<span className="text-indigo-400">Stream</span>
          </h1>
          <p className="mt-1 text-gray-400 text-sm">
            Комната:{" "}
            <span className="text-indigo-400 font-mono">{code}</span>
          </p>
        </div>

        <form
          onSubmit={handleJoin}
          className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-4"
        >
          <div>
            <label className="block text-gray-400 text-sm mb-1.5">
              Как вас зовут?
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
              maxLength={50}
              className="w-full bg-gray-800 text-white placeholder-gray-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Ваше имя"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl py-3 text-sm font-medium transition-colors"
          >
            {loading ? "Подключаемся..." : "Войти в урок"}
          </button>
        </form>

        <div className="text-center">
          <button
            onClick={() => router.push("/")}
            className="text-gray-600 hover:text-gray-400 text-sm transition-colors"
          >
            ← Ввести другой код
          </button>
        </div>
      </div>
    </main>
  );
}
