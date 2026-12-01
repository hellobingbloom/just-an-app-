import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, ShieldCheck, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";

const REQUIRED_VISITS = 5;
const VISITS_KEY = "bb:apk-share-platform-visits:v1";
const PENDING_KEY = "bb:apk-share-pending-platform:v1";
const SITE_URL = "https://bingbloom.site/";
const SHARE_MESSAGE = `Hey! 👋 I've been using this site for a while to watch and download movies free and I thought I'd share it with you today, it's called BingBloom and you can watch movies, series, anime and even live TV there and download to watch offline too with no annoying pop-ups, thought you might enjoy it too 😊\nOfficial Link: ${SITE_URL}`;

const platforms = [
  { label: "WhatsApp", priority: "Essential", href: `https://wa.me/?text=${encodeURIComponent(SHARE_MESSAGE)}` },
  { label: "Telegram", priority: "Essential", href: `https://t.me/share/url?url=${encodeURIComponent(SITE_URL)}&text=${encodeURIComponent(SHARE_MESSAGE)}` },
  { label: "Facebook", priority: "Essential", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SITE_URL)}&quote=${encodeURIComponent(SHARE_MESSAGE)}` },
  { label: "Instagram", priority: "High", href: "https://www.instagram.com/", copyFirst: true },
  { label: "X", priority: "High", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_MESSAGE)}` },
  { label: "Threads", priority: "High", href: `https://www.threads.net/intent/post?text=${encodeURIComponent(SHARE_MESSAGE)}` },
  { label: "Reddit", priority: "High", href: `https://www.reddit.com/submit?url=${encodeURIComponent(SITE_URL)}&title=${encodeURIComponent(SHARE_MESSAGE)}` },
  { label: "Snapchat", priority: "High", href: "https://www.snapchat.com/", copyFirst: true },
  { label: "Discord", priority: "High", href: "https://discord.com/channels/@me", copyFirst: true },
];

const readVisitCount = () => {
  try {
    const saved = Number(localStorage.getItem(VISITS_KEY));
    return Number.isFinite(saved) ? Math.min(REQUIRED_VISITS, Math.max(0, saved)) : 0;
  } catch {
    return 0;
  }
};

const DownloadApkPage = () => {
  const [visitCount, setVisitCount] = useState(readVisitCount);
  const [pendingPlatform, setPendingPlatform] = useState(() => {
    try {
      return localStorage.getItem(PENDING_KEY) || "";
    } catch {
      return "";
    }
  });
  const [copied, setCopied] = useState(false);
  const pendingRef = useRef(pendingPlatform);
  const leftPageRef = useRef(false);

  const completePlatformVisit = () => {
    if (!pendingRef.current) return;
    pendingRef.current = "";
    leftPageRef.current = false;
    setPendingPlatform("");
    try {
      localStorage.removeItem(PENDING_KEY);
    } catch {
      // Sharing progress remains available for this visit if storage is blocked.
    }
    setVisitCount((current) => {
      const next = Math.min(REQUIRED_VISITS, current + 1);
      try {
        localStorage.setItem(VISITS_KEY, String(next));
      } catch {
        // The current page still reflects the completed platform visit.
      }
      return next;
    });
  };

  useEffect(() => {
    const onBlur = () => {
      if (pendingRef.current) leftPageRef.current = true;
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") onBlur();
      else if (leftPageRef.current) completePlatformVisit();
    };
    const onFocus = () => {
      if (leftPageRef.current) completePlatformVisit();
    };

    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  const openPlatform = (label: string, copyFirst = false) => {
    pendingRef.current = label;
    leftPageRef.current = false;
    setPendingPlatform(label);
    try {
      localStorage.setItem(PENDING_KEY, label);
    } catch {
      // The in-memory return flow still works without storage.
    }
    if (copyFirst) void navigator.clipboard?.writeText(SHARE_MESSAGE).catch(() => undefined);
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(SHARE_MESSAGE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const unlocked = visitCount >= REQUIRED_VISITS;

  return (
    <AppLayout>
      <SEO title="Download BingBloom APK" description="Invite friends to unlock the free BingBloom Android app." />

      <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
        <section className="border-b border-border/70 pb-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary/15 text-primary">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">BingBloom for Android</p>
              <p className="text-xs text-muted-foreground">APK direct download</p>
            </div>
          </div>
          <h1 className="text-2xl font-semibold text-foreground">Invite to unlock the app</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Invite 5 people or groups to BingBloom and unlock your free app.
          </p>
        </section>

        <section className="border-b border-border/70 py-5" aria-label="Download progress">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-foreground">Download progress</h2>
            <span className="text-sm font-bold tabular-nums text-primary">{visitCount} / {REQUIRED_VISITS}</span>
          </div>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Download progress toward APK download"
            aria-valuemin={0}
            aria-valuemax={REQUIRED_VISITS}
            aria-valuenow={visitCount}
          >
            <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${visitCount / REQUIRED_VISITS * 100}%` }} />
          </div>
          {pendingPlatform && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>Opened {pendingPlatform}{["Instagram", "Discord"].includes(pendingPlatform) ? "; the message was copied to paste there" : ""}.</span>
              <button type="button" onClick={completePlatformVisit} className="font-semibold text-primary hover:underline">
                Count this platform visit
              </button>
            </div>
          )}
        </section>

        <section className="py-5">
          <div>
            <label htmlFor="bingbloom-share-message" className="text-xs font-medium text-muted-foreground">Message</label>
            <textarea
              id="bingbloom-share-message"
              readOnly
              value={SHARE_MESSAGE}
              rows={5}
              className="mt-2 w-full resize-y rounded-md border border-border bg-background p-3 text-xs leading-5 text-foreground"
            />
            <button
              type="button"
              onClick={copyMessage}
              className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-md border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy message"}
            </button>
          </div>
          <h2 className="mt-6 text-sm font-semibold text-foreground">Choose where to invite</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {platforms.map(({ label, priority, href, copyFirst }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => openPlatform(label, copyFirst)}
                className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-border/70 bg-card/70 px-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:border-primary/50 hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>{label}</span>
                <span className={`text-[9px] font-bold uppercase tracking-wide ${priority === "Essential" ? "text-primary" : "text-muted-foreground"}`}>
                  {priority}
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="border-t border-border/70 pt-5">
          {unlocked ? (
            <a
              href="/apk/bingbloom_19%20(11).apk"
              download="bingbloom_19 (11).apk"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              <Download className="h-4 w-4" /> Download APK
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-muted px-4 py-3 text-sm font-semibold text-muted-foreground"
            >
              <ShieldCheck className="h-4 w-4" /> Download unlocks after 5 invitations
            </button>
          )}
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Invite 5 people or groups to unlock the app. Progress is saved on this device.
          </p>
          <Link to="/install" className="mt-4 block text-center text-xs font-medium text-primary hover:underline">
            Installation guide
          </Link>
        </section>
      </main>
    </AppLayout>
  );
};

export default DownloadApkPage;
