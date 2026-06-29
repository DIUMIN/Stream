"use client";

import type { Tool } from "@/app/room/[code]/teacher/page";

type Shape = "circle" | "rounded" | "rect" | "hex";

interface Props {
  activeTool: Tool;
  onToolChange: (t: Tool) => void;
  color: string;
  onColorChange: (c: string) => void;
  size: number;
  onSizeChange: (s: number) => void;
  cameraShape: Shape;
  onCameraShapeChange: (s: Shape) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
}

const TOOLS: { id: Tool; icon: string; title: string }[] = [
  { id: "select", icon: "↖", title: "Выбор (Esc)" },
  { id: "pen", icon: "✏️", title: "Перо" },
  { id: "arrow", icon: "↗", title: "Стрелка" },
  { id: "text", icon: "T", title: "Текст" },
  { id: "highlight", icon: "▌", title: "Маркер" },
  { id: "eraser", icon: "⌫", title: "Ластик" },
  { id: "laser", icon: "🔴", title: "Лазер" },
];

const COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7", "#ffffff", "#000000"];

const SHAPES: { id: Shape; label: string }[] = [
  { id: "circle", label: "⬤" },
  { id: "rounded", label: "▣" },
  { id: "rect", label: "■" },
  { id: "hex", label: "⬡" },
];

function Btn({
  active, onClick, title, children,
}: {
  active?: boolean; onClick: () => void; title?: string; children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`w-10 h-10 rounded-xl flex items-center justify-center text-base transition-colors ${
        active
          ? "bg-indigo-600 text-white"
          : "text-gray-400 hover:bg-gray-800 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <div className="w-8 h-px bg-gray-800 my-1" />;
}

export default function Toolbar({
  activeTool, onToolChange,
  color, onColorChange,
  size, onSizeChange,
  cameraShape, onCameraShapeChange,
  onUndo, onRedo, onClear,
}: Props) {
  return (
    <div className="flex flex-col items-center gap-1">
      {/* Drawing tools */}
      {TOOLS.map((t) => (
        <Btn
          key={t.id}
          active={activeTool === t.id}
          onClick={() => onToolChange(t.id)}
          title={t.title}
        >
          {t.icon}
        </Btn>
      ))}

      <Divider />

      {/* Undo / Redo / Clear */}
      <Btn onClick={onUndo} title="Отменить (Ctrl+Z)">↩</Btn>
      <Btn onClick={onRedo} title="Повторить (Ctrl+Shift+Z)">↪</Btn>
      <Btn onClick={onClear} title="Очистить всё">🗑</Btn>

      <Divider />

      {/* Colors */}
      <div className="flex flex-col gap-1">
        {COLORS.map((c) => (
          <button
            key={c}
            onClick={() => onColorChange(c)}
            title={c}
            className={`w-6 h-6 rounded-full border-2 transition-all ${
              color === c ? "border-white scale-110" : "border-transparent"
            }`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>

      <Divider />

      {/* Pen size */}
      <div className="flex flex-col items-center gap-1">
        {[2, 4, 8].map((s) => (
          <button
            key={s}
            onClick={() => onSizeChange(s)}
            title={`Толщина ${s}`}
            className={`rounded-full transition-colors ${size === s ? "bg-indigo-600" : "bg-gray-700 hover:bg-gray-600"}`}
            style={{ width: s * 2 + 8, height: s * 2 + 8 }}
          />
        ))}
      </div>

      <Divider />

      {/* Camera shape */}
      <div className="flex flex-col gap-1">
        {SHAPES.map((sh) => (
          <Btn
            key={sh.id}
            active={cameraShape === sh.id}
            onClick={() => onCameraShapeChange(sh.id)}
            title={sh.id}
          >
            {sh.label}
          </Btn>
        ))}
      </div>
    </div>
  );
}
