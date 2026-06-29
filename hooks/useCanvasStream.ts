"use client";

// Captures a <canvas> element as a 30fps MediaStream.

import { useEffect, useRef, useState } from "react";

export function useCanvasStream(fps = 30) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  function attachCanvas(canvas: HTMLCanvasElement) {
    canvasRef.current = canvas;
    const s: MediaStream = (canvas as HTMLCanvasElement & { captureStream(fps: number): MediaStream }).captureStream(fps);
    setStream(s);
  }

  useEffect(() => {
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { attachCanvas, stream };
}
