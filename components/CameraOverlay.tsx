"use client";

import { useEffect, useRef, useState } from "react";

type Shape = "circle" | "rounded" | "rect" | "hex";

interface Props {
  shape: Shape;
}

const CLIP: Record<Shape, string> = {
  circle: "circle(50% at 50% 50%)",
  rounded: "inset(0% round 16px)",
  rect: "inset(0%)",
  hex: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
};

export default function CameraOverlay({ shape }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [pos, setPos] = useState({ x: 16, y: 16 });
  const [size, setSize] = useState(200);
  const dragging = useRef(false);
  const dragStart = useRef({ mx: 0, my: 0, px: 0, py: 0 });
  const [error, setError] = useState(false);

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: false })
      .then((stream) => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(() => setError(true));

    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream)
          .getTracks()
          .forEach((t) => t.stop());
      }
    };
  }, []);

  function onMouseDown(e: React.MouseEvent) {
    e.stopPropagation();
    dragging.current = true;
    dragStart.current = { mx: e.clientX, my: e.clientY, px: pos.x, py: pos.y };

    function onMove(ev: MouseEvent) {
      if (!dragging.current) return;
      setPos({
        x: dragStart.current.px + ev.clientX - dragStart.current.mx,
        y: dragStart.current.py + ev.clientY - dragStart.current.my,
      });
    }
    function onUp() {
      dragging.current = false;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  function onWheel(e: React.WheelEvent) {
    e.stopPropagation();
    setSize((s) => Math.max(80, Math.min(400, s - e.deltaY * 0.3)));
  }

  return (
    <div
      className="absolute z-20 cursor-grab active:cursor-grabbing"
      style={{ left: pos.x, top: pos.y, width: size, height: size }}
      onMouseDown={onMouseDown}
      onWheel={onWheel}
    >
      {error ? (
        <div
          className="w-full h-full bg-gray-800 flex items-center justify-center text-gray-500 text-xs"
          style={{ clipPath: CLIP[shape] }}
        >
          Нет камеры
        </div>
      ) : (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
          style={{ clipPath: CLIP[shape] }}
        />
      )}

      {/* Resize handle */}
      <div
        className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
        onMouseDown={(e) => {
          e.stopPropagation();
          const startSize = size;
          const startX = e.clientX;
          function onMove(ev: MouseEvent) {
            setSize(Math.max(80, Math.min(400, startSize + ev.clientX - startX)));
          }
          function onUp() {
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseup", onUp);
          }
          window.addEventListener("mousemove", onMove);
          window.addEventListener("mouseup", onUp);
        }}
      >
        <svg viewBox="0 0 16 16" className="w-full h-full text-white opacity-50">
          <path d="M6 14l8-8M10 14l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </div>
    </div>
  );
}
