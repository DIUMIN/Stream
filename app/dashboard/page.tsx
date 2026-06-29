"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Room } from "@/lib/supabase";

function generateCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export default function DashboardPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [teacherId, setTeacherId] = useState<string | null>(null);

  useEffect(() => {
    checkAuthAndLoad();
  }, []);

  async function checkAuthAndLoad() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }
    setTeacherId(user.id);
    await loadRooms(user.id);
    setLoading(false);
  }

  async function loadRooms(tid: string) {
    const { data } = await supabase
      .from("rooms")
      .select("*")
      .eq("teacher_id", tid)
      .order("created_at", { ascending: false });
    if (data) setRooms(data as Room[]);
  }

  async function createRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!teacherId || !newRoomName.trim()) return;
    setCreating(true);

    const code = generateCode();
    const { data, error } = await supabase
      .from("rooms")
      .insert({
        teacher_id: teacherId,
        name: newRoomName.trim(),
        code,
        is_active: false,
        settings: {},
      })
      .select()
      .single();

    if (!error && data) {
      setRooms((prev) => [data as Room, ...prev]);
      setNewRoomName("");
      setShowForm(false);
    }
    setCreating(false);
  }

  async function deleteRoom(id: string) {
    await supabase.from("rooms").delete().eq("id", id);
    setRooms((prev) => prev.filter((r) => r.id !== id));
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-500 text-sm">Загрузка...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <h1 className="text-lg font-bold">
          Teach<span className="text-indigo-400">Stream</span>
        </h1>
        <button
          onClick={logout}
          className="text-gray-500 hover:text-white text-sm transition-colors"
        >
          Выйти
        </button>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">
        {/* Title row */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Мои комнаты</h2>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-4 py-2 text-sm font-medium transition-colors"
          >
            + Создать комнату
          </button>
        </div>

        {/* Create form */}
        {showForm && (
          <form
            onSubmit={createRoom}
            className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex gap-3"
          >
            <input
              type="text"
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              required
              autoFocus
              placeholder="Название урока"
              className="flex-1 bg-gray-800 text-white placeholder-gray-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={creating}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap"
            >
              {creating ? "..." : "Создать"}
            </button>
          </form>
        )}

        {/* Room list */}
        {rooms.length === 0 ? (
          <div className="text-center py-16 text-gray-600">
            <p className="text-3xl mb-3">🎓</p>
            <p>Создайте первую комнату для урока</p>
          </div>
        ) : (
          <div className="space-y-3">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center gap-4"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{room.name}</p>
                  <p className="text-gray-500 text-sm mt-0.5 font-mono">
                    Код: {room.code}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Copy link */}
                  <button
                    onClick={() =>
                      navigator.clipboard.writeText(
                        `${window.location.origin}/join/${room.code}`
                      )
                    }
                    title="Скопировать ссылку"
                    className="text-gray-500 hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-800"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>

                  {/* Start lesson */}
                  <button
                    onClick={() => router.push(`/room/${room.code}/teacher`)}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-4 py-2 text-sm font-medium transition-colors"
                  >
                    Начать урок
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => deleteRoom(room.id)}
                    title="Удалить"
                    className="text-gray-600 hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-gray-800"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
