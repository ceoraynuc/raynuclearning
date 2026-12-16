"use client";

import { Download, Monitor, Smartphone, Tablet } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { LiveLogo } from "./live-logo";
import { cn } from "@/lib/utils";

/** The newest app files, published on each GitHub release of the Raynuc repo. */
const RELEASE = "https://github.com/ceoraynuc/raynuclearning/releases/latest/download";
export const APP_LINKS = {
  android: `${RELEASE}/Raynuc-Learning.apk`,
  windowsSetup: `${RELEASE}/Raynuc-Learning-Setup.exe`,
  windowsPortable: `${RELEASE}/Raynuc-Learning-Portable.exe`,
};

type Platform = "android" | "ios" | "windows" | "other";
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

function detect(): Platform {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/windows/i.test(ua)) return "windows";
  return "other";
}

function Card({ icon: Icon, title, mine, children }: { icon: typeof Smartphone; title: string; mine: boolean; children: React.ReactNode }) {
  return (
    <section className={cn("flex flex-col rounded-[24px] bg-surface p-6 shadow-sm ring-1 ring-line", mine && "ring-2 ring-brand")}>
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand"><Icon className="size-5" /></span>
        <h2 className="text-[1.1875rem] font-bold">{title}</h2>
        {mine && <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-[0.6875rem] font-semibold text-brand-fg">This device</span>}
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-3 text-[0.9062rem] leading-relaxed text-muted">{children}</div>
    </section>
  );
}

export function InstallOptions() {
  const noop = () => () => {};
  const platform = useSyncExternalStore<Platform>(noop, detect, () => "other");
  const standalone = useSyncExternalStore(noop, () => window.matchMedia("(display-mode: standalone)").matches, () => false);
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [justInstalled, setInstalled] = useState(false);
  const installed = standalone || justInstalled;

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  return (
    <div className="pb-16">
      <div className="mb-8 flex items-center gap-4 rounded-[24px] bg-surface-2 p-5">
        <LiveLogo className="size-14" />
        <p className="text-[0.9062rem] leading-relaxed text-muted">
          {installed ? "You're already using the Raynuc app on this device." : "Tap the logo to see it draw a new form. It moves the same way in every app."}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card icon={Smartphone} title="Android" mine={platform === "android"}>
          <p>For Android phones and tablets. Download the app, open the file, and allow installing from your browser if Android asks.</p>
          <Button asChild className="mt-auto w-fit"><a href={APP_LINKS.android}><Download /> Download for Android</a></Button>
        </Card>

        <Card icon={Tablet} title="iPhone and iPad" mine={platform === "ios"}>
          <p>Add Raynuc to your Home Screen and it opens full screen like an app:</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Open this page in Safari.</li>
            <li>Tap the Share button.</li>
            <li>Tap <span className="font-semibold text-fg">Add to Home Screen</span>.</li>
          </ol>
        </Card>

        <Card icon={Monitor} title="Windows" mine={platform === "windows"}>
          <p>For Windows 10 and 11. If Windows shows a blue warning the first time, choose More info, then Run anyway.</p>
          <div className="mt-auto flex flex-wrap gap-2">
            <Button asChild><a href={APP_LINKS.windowsSetup}><Download /> Download installer</a></Button>
            <Button asChild variant="secondary"><a href={APP_LINKS.windowsPortable}>Portable version</a></Button>
          </div>
        </Card>
      </div>

      {prompt && !installed && (
        <div className="mt-6 flex flex-col items-start gap-3 rounded-[24px] bg-brand-soft p-5 sm:flex-row sm:items-center">
          <p className="flex-1 text-[0.9062rem] text-fg">Your browser can also install Raynuc as an app right now, with no download.</p>
          <Button
            onClick={async () => {
              await prompt.prompt();
              const choice = await prompt.userChoice;
              if (choice.outcome === "accepted") setInstalled(true);
              setPrompt(null);
            }}
          >
            Install from browser
          </Button>
        </div>
      )}
    </div>
  );
}
