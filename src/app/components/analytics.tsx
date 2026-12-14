"use client";

import { useEffect, useState } from "react";

const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
const key = "fumu-analytics-v1";
type Choice = "yes" | "no";
type TagWindow = Window & { dataLayer?: unknown[] };
let active = false;

function tag(...args: unknown[]) {
  // Google's queue consumes Arguments objects.
  const queue = ((window as TagWindow).dataLayer ??= []);
  function enqueue(...values: unknown[]) {
    // eslint-disable-next-line prefer-rest-params -- gtag expects an Arguments object
    if (values.length) queue.push(arguments);
  }
  enqueue(...args);
}

function start() {
  if (active || !id) return;
  active = true;
  tag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  tag("js", new Date());
  tag("config", id, {
    page_location: location.origin + location.pathname,
    page_referrer: document.referrer.split(/[?#]/)[0],
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = document.createElement("script");
  script.async = true;
  script.referrerPolicy = "no-referrer";
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.appendChild(script);
}

function clearCookies() {
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!/^_ga(?:_|$)/.test(name)) continue;
    for (const domain of ["", "; Domain=fumu.world"]) {
      document.cookie = name + "=; Max-Age=0; Path=/" + domain;
    }
  }
}

export function trackEnquiry() {
  if (active) tag("event", "generate_lead");
}

export function Analytics() {
  const [view, setView] = useState<"hidden" | "ask" | "settings">("hidden");

  useEffect(() => {
    if (!id || !/^G-[A-Z0-9]+$/.test(id) || process.env.NODE_ENV !== "production" ||
        !["fumu.world", "www.fumu.world"].includes(location.hostname)) return;
    if (navigator.doNotTrack === "1" ||
        ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)) {
      clearCookies();
      return;
    }
    let choice;
    try { choice = localStorage.getItem(key); } catch { return; }
    if (choice === "yes") start();
    const frame = requestAnimationFrame(() => setView(choice ? "settings" : "ask"));

    function click(event: MouseEvent) {
      if (!active || !(event.target instanceof Element)) return;
      const el = event.target.closest<HTMLElement>("[data-fumu-event]");
      if (!el) return;
      const name = el.dataset.fumuEvent;
      if (name === "product_details") {
        tag("event", name, { product_name: el.dataset.product });
      } else if (name && ["explore_range", "instagram_click", "email_click"].includes(name)) {
        tag("event", name);
      }
    }
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) location.reload();
    }
    document.addEventListener("click", click, true);
    window.addEventListener("storage", sync);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", click, true);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function choose(choice: Choice) {
    try { localStorage.setItem(key, choice); } catch {
      if (choice === "yes") return setView("settings");
    }
    setView("settings");
    if (choice === "yes") start();
    else if (active) {
      active = false;
      tag("consent", "update", { analytics_storage: "denied" });
      clearCookies();
      location.reload();
    }
  }

  if (view === "hidden") return null;
  if (view === "settings") return (
    <button className="p-2 text-xs underline" onClick={() => setView("ask")}>Cookie settings</button>
  );
  return (
    <aside aria-label="Analytics cookies" className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-lg border border-black bg-white p-4 text-sm text-black shadow-lg">
      <p>Allow Google Analytics cookies to help FUMU understand visits, product interest and enquiries? You can change your choice below the footer. <a className="underline" href="https://policies.google.com/technologies/partner-sites">How Google uses data</a></p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button className="border p-2 hover:bg-black hover:text-white" onClick={() => choose("no")}>Decline</button>
        <button className="border p-2 hover:bg-black hover:text-white" onClick={() => choose("yes")}>Allow analytics</button>
      </div>
    </aside>
  );
}
