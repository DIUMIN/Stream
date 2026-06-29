"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useStudentRTC } from "@/hooks/useStudentRTC";

export default function StudentRoom() {
  const params = useParams();
  const router = useRouter();
  const code = params.code as string;
  const [studentName, setStudentName] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);

  // Get name from sessionStorage (set by join page)
  useEffect(() => {
    const name = sessionStorage.getItem("student_name") || "";
    if (!name) {
      router.push(`/join/${code}`);
      return;
    }
    setStudentName(name);
  }, [code, router]);

  const { stream, connected, error } = useStudentRTC(code, studentName);

  // Attach stream to video
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <header className="h-12 bg-gray-900 border-b border-gray-800 flex items-center px-4 gap-3 shrink-0">
        <span className="text-white font-semibold text-sm">
          Teach<span className="text-indigo-400">Stream</span>
        </span>
        <span className="text-gray-600 text-xs font-mono">#{code}</span>
        {studentName && (
          <span className="text-gray-500 text-xs ml-1">· {studentName}</span>
        )}
        <div className="flex-1" />
        <div className={`flex items-center gap-1.5 text-xs ${connected ? "text-green-400" : "text-gray-500"}`}>
          <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-400 animate-pulse" : "bg-gray-600"}`} />
          {connected ? "Подключён" : "Ожидание учителя..."}
        </div>
      </header>

      {/* Main view */}
      <main className="flex-1 flex items-center justify-center bg-gray-950 relative">
        {error ? (
          <div className="text-center space-y-3">
            <p className="text-red-400 text-sm">{error}</p>
            <button
              onClick={() => router.push(`/join/${code}`)}
              className="text-gray-400 hover:text-white text-sm underline"
            >
              Попробовать снова
            </button>
          </div>
        ) : !connected ? (
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-gray-400 text-sm">Ждём начала урока...</p>
            <p className="text-gray-600 text-xs">Комната: <span className="font-mono text-indigo-400">{code}</span></p>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="max-w-full max-h-full w-full h-full object-contain"
          />
        )}
      </main>

      {/* Footer */}
      <footer className="h-10 bg-gray-900 border-t border-gray-800 flex items-center justify-center shrink-0">
        <button
          onClick={() => {
            sessionStorage.removeItem("student_name");
            router.push("/");
          }}
          className="text-gray-600 hover:text-red-400 text-xs transition-colors"
        >
          Покинуть урок
        </button>
      </footer>
    </div>
  );
}
