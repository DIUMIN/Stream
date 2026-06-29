"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import type { Tool } from "@/app/room/[code]/teacher/page";

interface Props {
  tool: Tool;
  color: string;
  size: number;
}

interface AnnotationHandle {
  undo: () => void;
  redo: () => void;
  clear: () => void;
}

const AnnotationCanvas = forwardRef<AnnotationHandle, Props>(
  ({ tool, color, size }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const drawing = useRef(false);
    const lastPos = useRef<{ x: number; y: number } | null>(null);
    const history = useRef<ImageData[]>([]);
    const redoStack = useRef<ImageData[]>([]);
    const laserTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    useImperativeHandle(ref, () => ({
      undo() {
        const canvas = canvasRef.current;
        if (!canvas || history.current.length === 0) return;
        const ctx = canvas.getContext("2d")!;
        redoStack.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
        const prev = history.current.pop()!;
        ctx.putImageData(prev, 0, 0);
      },
      redo() {
        const canvas = canvasRef.current;
        if (!canvas || redoStack.current.length === 0) return;
        const ctx = canvas.getContext("2d")!;
        history.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
        const next = redoStack.current.pop()!;
        ctx.putImageData(next, 0, 0);
      },
      clear() {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d")!;
        history.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
        redoStack.current = [];
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      },
    }));

    // Resize canvas to match parent
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const resize = () => {
        const { width, height } = canvas.parentElement!.getBoundingClientRect();
        const img = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d")!.putImageData(img, 0, 0);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas.parentElement!);
      return () => ro.disconnect();
    }, []);

    // Keyboard undo/redo
    useEffect(() => {
      function onKey(e: KeyboardEvent) {
        if ((e.ctrlKey || e.metaKey) && e.key === "z") {
          if (e.shiftKey) {
            const canvas = canvasRef.current;
            if (!canvas || redoStack.current.length === 0) return;
            const ctx = canvas.getContext("2d")!;
            history.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
            ctx.putImageData(redoStack.current.pop()!, 0, 0);
          } else {
            const canvas = canvasRef.current;
            if (!canvas || history.current.length === 0) return;
            const ctx = canvas.getContext("2d")!;
            redoStack.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
            ctx.putImageData(history.current.pop()!, 0, 0);
          }
        }
      }
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, []);

    function getPos(e: React.MouseEvent | React.TouchEvent) {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    }

    function saveHistory() {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;
      history.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
      if (history.current.length > 50) history.current.shift();
      redoStack.current = [];
    }

    function onPointerDown(e: React.MouseEvent) {
      if (tool === "select" || tool === "laser") return;
      drawing.current = true;
      const pos = getPos(e);
      lastPos.current = pos;
      saveHistory();

      if (tool === "text") {
        const text = prompt("Текст:");
        if (!text) { drawing.current = false; return; }
        const ctx = canvasRef.current!.getContext("2d")!;
        ctx.fillStyle = color;
        ctx.font = `${size * 6}px sans-serif`;
        ctx.fillText(text, pos.x, pos.y);
        drawing.current = false;
      }
    }

    function onPointerMove(e: React.MouseEvent) {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;
      const pos = getPos(e);

      if (tool === "laser") {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Draw laser dot by redrawing from history
        const last = history.current[history.current.length - 1];
        if (last) ctx.putImageData(last, 0, 0);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, size * 4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 50, 50, 0.7)";
        ctx.fill();
        if (laserTimeout.current) clearTimeout(laserTimeout.current);
        laserTimeout.current = setTimeout(() => {
          const last2 = history.current[history.current.length - 1];
          if (last2) ctx.putImageData(last2, 0, 0);
          else ctx.clearRect(0, 0, canvas.width, canvas.height);
        }, 200);
        return;
      }

      if (!drawing.current || !lastPos.current) return;

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (tool === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineWidth = size * 6;
        ctx.beginPath();
        ctx.moveTo(lastPos.current.x, lastPos.current.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        ctx.globalCompositeOperation = "source-over";
      } else if (tool === "highlight") {
        ctx.globalAlpha = 0.3;
        ctx.strokeStyle = color;
        ctx.lineWidth = size * 8;
        ctx.beginPath();
        ctx.moveTo(lastPos.current.x, lastPos.current.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (tool === "pen") {
        ctx.strokeStyle = color;
        ctx.lineWidth = size;
        ctx.beginPath();
        ctx.moveTo(lastPos.current.x, lastPos.current.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      }

      lastPos.current = pos;
    }

    function onPointerUp(e: React.MouseEvent) {
      if (!drawing.current) return;
      drawing.current = false;

      if (tool === "arrow" && lastPos.current) {
        const canvas = canvasRef.current!;
        const ctx = canvas.getContext("2d")!;
        const pos = getPos(e);
        const from = lastPos.current;
        drawArrow(ctx, from.x, from.y, pos.x, pos.y, color, size);
      }

      lastPos.current = null;
    }

    function drawArrow(
      ctx: CanvasRenderingContext2D,
      x1: number, y1: number,
      x2: number, y2: number,
      clr: string, lw: number
    ) {
      const headLen = 20;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      ctx.strokeStyle = clr;
      ctx.fillStyle = clr;
      ctx.lineWidth = lw;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    }

    const cursor =
      tool === "eraser" ? "cell"
      : tool === "laser" ? "crosshair"
      : tool === "select" ? "default"
      : "crosshair";

    return (
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-10"
        style={{ cursor, touchAction: "none" }}
        onMouseDown={onPointerDown}
        onMouseMove={onPointerMove}
        onMouseUp={onPointerUp}
        onMouseLeave={onPointerUp}
      />
    );
  }
);

AnnotationCanvas.displayName = "AnnotationCanvas";
export default AnnotationCanvas;
