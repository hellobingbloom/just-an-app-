import { useEffect, useState } from "react";

interface Props {
  title: string;
  releaseDate?: string;
  poster?: string;
}

const ReleaseCountdown = ({ title, releaseDate, poster }: Props) => {
  const [now, setNow] = useState(() => Date.now());
  const target = releaseDate ? Date.parse(`${releaseDate}T00:00:00Z`) : Number.NaN;

  useEffect(() => {
    if (!Number.isFinite(target) || target <= Date.now()) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  const remaining = Math.floor((target - now) / 1000);
  if (!Number.isFinite(target) || remaining <= 0) return null;

  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;
  const dateLabel = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(target);

  return (
    <aside className="mb-4 flex items-center gap-3 rounded-lg border border-border/70 bg-card/70 p-3" aria-label={`${title} upcoming release`}>
      {poster && <img src={poster} alt="" className="h-14 w-10 shrink-0 rounded object-cover" loading="lazy" />}
      <div className="min-w-0">
        <p className="text-xs font-semibold text-foreground">Not released yet · {dateLabel}</p>
        <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{title} is expected to release in</p>
        <p className="mt-1 font-mono text-xs font-semibold tabular-nums text-primary" aria-live="off">
          {days}d {String(hours).padStart(2, "0")}h {String(minutes).padStart(2, "0")}m {String(seconds).padStart(2, "0")}s
        </p>
      </div>
    </aside>
  );
};

export default ReleaseCountdown;