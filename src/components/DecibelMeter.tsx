"use client";

import { cn } from "@/lib/utils";

interface DecibelMeterProps {
  decibel: number;
  threshold: number;
  className?: string;
}

export function DecibelMeter({
  decibel,
  threshold,
  className,
}: DecibelMeterProps) {
  // Normalize decibel for display (e.g., 0-120dB range)
  // Assuming decibel is coming in roughly calibrated 0-100 range from hook
  const normalizedValue = Math.min(100, Math.max(0, decibel));

  // Determine color based on value relative to threshold
  // If decibel > threshold, it's danger (Red)
  // If decibel > threshold - 10, it's warning (Orange)
  // Else safe (Green)

  let colorClass = "bg-green-500";
  if (decibel >= threshold) {
    colorClass = "bg-red-500";
  } else if (decibel >= threshold - 10) {
    colorClass = "bg-orange-500";
  }

  return (
    <div className={cn("w-full space-y-4", className)}>
      <div className="flex justify-between items-end">
        <span className="text-4xl font-bold tracking-tighter">
          {decibel.toFixed(1)}{" "}
          <span className="text-lg text-muted-foreground font-normal">dB</span>
        </span>
        <span className="text-sm text-muted-foreground pb-1">
          Limit: {threshold} dB
        </span>
      </div>

      {/* Custom Progress Bar with dynamic color */}
      <div className="h-4 w-full bg-secondary overflow-hidden rounded-full">
        <div
          className={cn(
            "h-full transition-all duration-150 ease-out",
            colorClass,
          )}
          style={{ width: `${normalizedValue}%` }}
        />
      </div>

      <div className="flex justify-between text-xs text-muted-foreground px-1">
        <span>0 dB (Silence)</span>
        <span>100 dB (Loud)</span>
      </div>
    </div>
  );
}
