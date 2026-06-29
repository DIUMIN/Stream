"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  file: File;
  page: number;
  onTotalPages: (n: number) => void;
}

export default function PdfViewer({ file, page, onTotalPages }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfDoc, setPdfDoc] = useState<unknown>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);

  // Load PDF when file changes
  useEffect(() => {
    let cancelled = false;
    async function load() {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.mjs",
        import.meta.url
      ).toString();

      const arrayBuffer = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      if (cancelled) return;
      setPdfDoc(doc);
      onTotalPages(doc.numPages);
    }
    load();
    return () => { cancelled = true; };
  }, [file, onTotalPages]);

  // Render page
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current || !containerRef.current) return;

    let cancelled = false;

    async function render() {
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const doc = pdfDoc as any;
      const pdfPage = await doc.getPage(page);
      if (cancelled) return;

      const container = containerRef.current!;
      const { width: cw, height: ch } = container.getBoundingClientRect();

      const viewport = pdfPage.getViewport({ scale: 1 });
      const scale = Math.min(cw / viewport.width, ch / viewport.height) * 0.95;
      const scaled = pdfPage.getViewport({ scale });

      const canvas = canvasRef.current!;
      canvas.width = scaled.width;
      canvas.height = scaled.height;

      const ctx = canvas.getContext("2d")!;
      const task = pdfPage.render({ canvasContext: ctx, viewport: scaled });
      renderTaskRef.current = task;
      try {
        await task.promise;
      } catch {
        // render cancelled — ignore
      }
    }

    render();
    return () => { cancelled = true; };
  }, [pdfDoc, page]);

  return (
    <div ref={containerRef} className="absolute inset-0 flex items-center justify-center bg-gray-950">
      <canvas
        ref={canvasRef}
        className="shadow-2xl rounded"
        style={{ maxWidth: "100%", maxHeight: "100%" }}
      />
    </div>
  );
}
