"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface CountdownTimerProps {
  endsAt: string;
  compact?: boolean;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calcParts(endsAt: string): TimeParts {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds, expired: false };
}

export default function CountdownTimer({
  endsAt,
  compact = false,
}: CountdownTimerProps) {
  const [parts, setParts] = useState<TimeParts>(() => calcParts(endsAt));

  useEffect(() => {
    setParts(calcParts(endsAt));
    const id = setInterval(() => {
      setParts(calcParts(endsAt));
    }, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  if (parts.expired) {
    return (
      <span className="text-[11px] font-bold text-rose-400">
        Periode Berakhir
      </span>
    );
  }

  const pad = (n: number) => String(n).padStart(2, "0");

  if (compact) {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#FDE047]">
        <Clock className="w-3 h-3 text-[#D4AF37]" />
        {parts.days}h {pad(parts.hours)}:{pad(parts.minutes)}:{pad(parts.seconds)}
      </span>
    );
  }

  const boxes = [
    { label: "Hari", value: pad(parts.days) },
    { label: "Jam", value: pad(parts.hours) },
    { label: "Mnt", value: pad(parts.minutes) },
    { label: "Dtk", value: pad(parts.seconds) },
  ];

  return (
    <div className="flex items-center gap-1.5">
      {boxes.map((box) => (
        <div
          key={box.label}
          className="bg-[#0A1622] border border-slate-700 rounded-lg px-2 py-1 text-center min-w-[42px]"
        >
          <span className="block font-mono text-sm font-black text-[#FDE047] leading-none">
            {box.value}
          </span>
          <span className="block text-[9px] font-bold text-slate-400 uppercase mt-0.5">
            {box.label}
          </span>
        </div>
      ))}
    </div>
  );
}
