"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import AnnotationCanvas from "@/components/AnnotationCanvas";
import PdfViewer from "@/components/PdfViewer";
import CameraOverlay from "@/components/CameraOverlay";
import Toolbar from "@/components/Toolbar";
import { useTeacherRTC } from "@/hooks/useTeacherRTC";

export type Tool = "pen" | "arrow" | "text" | "highlight" | "eraser" | "laser" | "select";
export type CamShape = "circle" | "rounded" | "rect" | "hex";

export default function TeacherRoom() {
  const params = useParams();
  const router = useRouter();
  const code = params.code as string;

  const [ready, setReady] = useState(false);

  // PDF state
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfPage, setPdfPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  // Annotation tool
  const [activeTool, setActiveTool] = useState<Tool>("pen");
  const [penColor, setPenColor] = useState("#ef4444");
  const [penSize, setPenSize] = useState(3);

  // Camera
  const [showCamera, setShowCamera] = useState(true);
  const [cameraShape, setCameraShape] = useState<CamShape>("rounded");

  // Composite canvas stream for WebRTC
  const compositeRef = useRef<HTMLCanvasElement | null>(null);
  const [compositeStream, setCompositeStream] = useState<MediaStream | null>(null);

  // Students panel
  const [showStudents, setShowStudents] = useState(true);

  const annotationRef = useRef<{ undo: () => void; redo: () => void; clear: () => void } | null>(null);

  // RTC
  const { students } = useTeacherRTC(code, compositeStream);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) router.push("/login");
      else setReady(true);
    });
  }, [router]);

  // Start composite stream once canvas is ready
  const attachComposite = useCallback((canvas: HTMLCanvasElement | null) => {
    if (!canvas || compositeRef.current === canvas) return;
    compositeRef.current = canvas;
    const stream: MediaStream = (canvas as HTMLCanvasElement & { captureStream(fps: number): MediaStream }).captureStream(30);
    setCompositeStream(stream);
  }, []);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file?.type === "application/pdf") {
      setPdfFile(file);
      setPdfPage(1);
    }
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-gray-500 text-sm">
        Загрузка...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col select-none overflow-hidden">
      {/* Top bar */}
      <header className="h-12 bg-gray-900 border-b border-gray-800 flex items-center px-4 gap-4 shrink-0">
        <span className="text-white font-semibold text-sm">
          Teach<span className="text-indigo-400">Stream</span>
        </span>
        <span className="text-gray-600 text-xs font-mono">#{code}</span>

        <div className="flex-1" />

        <label className="cursor-pointer bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs rounded-lg px-3 py-1.5 transition-colors">
          📄 Открыть PDF
          <input type="file" accept=".pdf" onChange={handleFileUpload} className="hidden" />
        </label>

        <button
          onClick={() => setShowCamera((v) => !v)}
          className={`text-xs rounded-lg px-3 py-1.5 transition-colors ${
            showCamera ? "bg-indigo-600 text-white" : "bg-gray-800 text-gray-400 hover:text-white"
          }`}
        >
          📷 Камера
        </button>

        <button
          onClick={() => setShowStudents((v) => !v)}
          className={`text-xs rounded-lg px-3 py-1.5 transition-colors relative ${
            showStudents ? "bg-gray-700 text-white" : "bg-gray-800 text-gray-400 hover:text-white"
          }`}
        >
          👥 {students.length}
        </button>

        <button
          onClick={() => {
            // Copy join link
            navigator.clipboard.writeText(`${window.location.origin}/join/${code}`);
          }}
          title="Скопировать ссылку для учеников"
          className="bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs rounded-lg px-3 py-1.5 transition-colors"
        >
          🔗 Поделиться
        </button>

        <button
          onClick={() => router.push("/dashboard")}
          className="text-gray-600 hover:text-white text-xs transition-colors"
        >
          ← Выход
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: PDF page thumbnails */}
        {pdfFile && totalPages > 1 && (
          <aside className="w-20 bg-gray-900 border-r border-gray-800 overflow-y-auto flex flex-col gap-2 py-2 px-1 shrink-0">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPdfPage(p)}
                className={`text-xs rounded-lg py-2 transition-colors ${
                  p === pdfPage
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white"
                }`}
              >
                {p}
              </button>
            ))}
          </aside>
        )}

        {/* Center: canvas area */}
        <main className="flex-1 relative overflow-hidden bg-gray-950" ref={attachComposite as unknown as React.Ref<HTMLDivElement>}>
          {pdfFile ? (
            <PdfViewer file={pdfFile} page={pdfPage} onTotalPages={setTotalPages} />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-700 gap-3 pointer-events-none">
              <div className="text-5xl">📄</div>
              <p className="text-sm">Откройте PDF или начните рисовать</p>
              <p className="text-xs text-gray-800">Ученики видят этот экран в реальном времени</p>
            </div>
          )}

          <AnnotationCanvas
            ref={annotationRef}
            tool={activeTool}
            color={penColor}
            size={penSize}
          />

          {showCamera && <CameraOverlay shape={cameraShape} />}
        </main>

        {/* Right: toolbar */}
        <aside className="w-14 bg-gray-900 border-l border-gray-800 flex flex-col items-center py-3 gap-1 shrink-0">
          <Toolbar
            activeTool={activeTool}
            onToolChange={setActiveTool}
            color={penColor}
            onColorChange={setPenColor}
            size={penSize}
            onSizeChange={setPenSize}
            cameraShape={cameraShape}
            onCameraShapeChange={setCameraShape}
            onUndo={() => annotationRef.current?.undo()}
            onRedo={() => annotationRef.current?.redo()}
            onClear={() => annotationRef.current?.clear()}
          />
        </aside>

        {/* Students panel */}
        {showStudents && (
          <aside className="w-48 bg-gray-900 border-l border-gray-800 flex flex-col shrink-0">
            <div className="px-3 py-2 border-b border-gray-800">
              <p className="text-gray-400 text-xs font-medium">Ученики ({students.length})</p>
            </div>
            <div className="flex-1 overflow-y-auto py-2">
              {students.length === 0 ? (
                <p className="text-gray-600 text-xs px-3 py-4 text-center">
                  Никто не подключился
                </p>
              ) : (
                students.map((s) => (
                  <div key={s.id} className="flex items-center gap-2 px-3 py-2">
                    <span className="w-2 h-2 bg-green-400 rounded-full shrink-0" />
                    <span className="text-gray-300 text-xs truncate">{s.name}</span>
                  </div>
                ))
              )}
            </div>
            <div className="p-2 border-t border-gray-800">
              <button
                onClick={() => navigator.clipboard.writeText(`${window.location.origin}/join/${code}`)}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded-lg py-2 transition-colors"
              >
                Скопировать ссылку
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Bottom: PDF nav */}
      {pdfFile && totalPages > 1 && (
        <footer className="h-10 bg-gray-900 border-t border-gray-800 flex items-center justify-center gap-4 shrink-0">
          <button
            onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
            disabled={pdfPage === 1}
            className="text-gray-400 hover:text-white disabled:opacity-30 transition-colors text-sm px-3"
          >
            ←
          </button>
          <span className="text-gray-400 text-xs">{pdfPage} / {totalPages}</span>
          <button
            onClick={() => setPdfPage((p) => Math.min(totalPages, p + 1))}
            disabled={pdfPage === totalPages}
            className="text-gray-400 hover:text-white disabled:opacity-30 transition-colors text-sm px-3"
          >
            →
          </button>
        </footer>
      )}
    </div>
  );
}
