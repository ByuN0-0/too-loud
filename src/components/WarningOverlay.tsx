"use client";

interface WarningOverlayProps {
  show: boolean;
  message?: string;
}

export function WarningOverlay({
  show,
  message = "Too Loud!!",
}: WarningOverlayProps) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-red-600/90 animate-pulse pointer-events-none">
      <div className="text-center animate-bounce">
        <h1 className="text-9xl font-black text-white tracking-widest uppercase drop-shadow-lg">
          {message}
        </h1>
        <p className="text-white/80 text-2xl mt-4 font-bold">
          Please lower your voice
        </p>
      </div>
    </div>
  );
}
