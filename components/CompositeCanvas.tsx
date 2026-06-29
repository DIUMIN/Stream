"use client";

// Compositor: merges PDF layer + annotation canvas + camera video
// into a single <canvas> that can be captured as a MediaStream.

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

interface Props {
  pdfCanvas: HTMLCanvasElement | null;
  annotationCanvas: HTMLCanvasElement | null;
  cameraVideo: HTMLVideoElement | null;
  cameraClip: string;
  cameraRect: { x: number; y: number; w: number; h: number };
  width: number;
  height: number;
}

export interface CompositeHandle {
  canvas: HTMLCanvasElement | null;
}

const CompositeCanvas = forwardRef<CompositeHandle, Props>(
  ({ pdfCanvas, annotationCanvas, cameraVideo, cameraClip, cameraRect, width, height }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const rafRef = useRef<number>(0);

    useImperativeHandle(ref, () => ({ canvas: canvasRef.current }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d")!;

      function draw() {
        ctx.clearRect(0, 0, width, height);

        // 1. PDF layer
        if (pdfCanvas) {
          ctx.drawImage(pdfCanvas, 0, 0, width, height);
        } else {
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(0, 0, width, height);
        }

        // 2. Annotation layer
        if (annotationCanvas) {
          ctx.drawImage(annotationCanvas, 0, 0, width, height);
        }

        // 3. Camera layer (clipped)
        if (cameraVideo && cameraVideo.readyState >= 2) {
          ctx.save();
          const { x, y, w, h } = cameraRect;
          const path = new Path2D();
          if (cameraClip === "circle") {
            path.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
          } else if (cameraClip === "rounded") {
            const r = 16;
            path.roundRect(x, y, w, h, r);
          } else if (cameraClip === "hex") {
            const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2;
            [[0.5, 0], [1, 0.25], [1, 0.75], [0.5, 1], [0, 0.75], [0, 0.25]].forEach(([fx, fy], i) => {
              i === 0 ? path.moveTo(x + fx * w, y + fy * h) : path.lineTo(x + fx * w, y + fy * h);
              void cx; void cy; void rx; void ry;
            });
            path.closePath();
          } else {
            path.rect(x, y, w, h);
          }
          ctx.clip(path);
          ctx.drawImage(cameraVideo, x, y, w, h);
          ctx.restore();
        }

        rafRef.current = requestAnimationFrame(draw);
      }

      rafRef.current = requestAnimationFrame(draw);
      return () => cancelAnimationFrame(rafRef.current);
    }, [pdfCanvas, annotationCanvas, cameraVideo, cameraClip, cameraRect, width, height]);

    return (
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="hidden"
      />
    );
  }
);

CompositeCanvas.displayName = "CompositeCanvas";
export default CompositeCanvas;
