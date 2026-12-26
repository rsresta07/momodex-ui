"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { detectDevice, type Device } from "./device";
import { INSTALL_CHANGED } from "./installPrompt";

export interface InstallGuide {
  title: string;
  intro: string;
  steps: { title: string; text: string }[];
}

const GUIDES = {
  iosSafari: {
    title: "Install on your iPhone or iPad",
    intro: "Three taps in Safari.",
    steps: [
      { title: "Tap Share", text: "The square with an arrow pointing up." },
      { title: "Choose Add to Home Screen", text: "Scroll down the list until you see it." },
      { title: "Tap Add", text: "Then open the app from your Home Screen." },
    ],
  },
  iosOther: {
    title: "Open this page in Safari",
    intro: "On iPhone and iPad, installing works best from Safari.",
    steps: [
      { title: "Copy this page's address", text: "From the address bar of this browser." },
      { title: "Paste it in Safari", text: "Open the Safari app and go to the page." },
      { title: "Tap Share, then Add to Home Screen", text: "Then tap Add." },
    ],
  },
  macSafari: {
    title: "Install on your Mac",
    intro: "For Safari on macOS Sonoma or newer.",
    steps: [
      { title: "Open the File menu", text: "Or click Share in the toolbar." },
      { title: "Choose Add to Dock", text: "Then click Add." },
    ],
  },
  androidMenu: {
    title: "Install on your phone",
    intro: "Use the browser's menu.",
    steps: [
      { title: "Open the menu", text: "The three dots in the corner." },
      { title: "Tap Install app", text: "Some versions call it Add to Home screen." },
      { title: "Tap Install", text: "The app appears on your home screen." },
    ],
  },
  desktopMenu: {
    title: "Install on your computer",
    intro: "Use the address bar or the browser's menu.",
    steps: [
      { title: "Look for the install icon", text: "At the right end of the address bar." },
      { title: "Or open the menu", text: "Choose Install, or Install this site as an app." },
    ],
  },
  inApp: {
    title: "Open this page in your browser",
    intro: "This app shows links in a small browser of its own, which cannot install.",
    steps: [
      { title: "Open its menu", text: "The three dots or the share icon." },
      { title: "Choose Open in browser", text: "Then install from there." },
    ],
  },
  unsupported: {
    title: "This browser cannot install apps",
    intro: "Open this page in Chrome, Edge or Safari and install it from there.",
    steps: [],
  },
} satisfies Record<string, InstallGuide>;

function guideFor({ os, browser }: Device): InstallGuide {
  if (browser === "in-app") return GUIDES.inApp;
  if (os === "ios") return browser === "safari" ? GUIDES.iosSafari : GUIDES.iosOther;
  if (os === "android") return GUIDES.androidMenu;
  if (os === "mac" && browser === "safari") return GUIDES.macSafari;
  return browser === "chromium" ? GUIDES.desktopMenu : GUIDES.unsupported;
}

/** Chrome's and Edge's own install box. */
interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    /** Caught by the inline script in layout.tsx, because browsers offer it before React has started. */
    installPrompt?: InstallPrompt | null;
  }
}

function subscribe(onChange: () => void) {
  const mode = window.matchMedia("(display-mode: standalone)");
  window.addEventListener(INSTALL_CHANGED, onChange);
  mode.addEventListener("change", onChange);
  return () => {
    window.removeEventListener(INSTALL_CHANGED, onChange);
    mode.removeEventListener("change", onChange);
  };
}

export function useInstall() {
  const prompt = useSyncExternalStore(subscribe, () => window.installPrompt ?? null, () => null);
  const key = useSyncExternalStore(subscribe, () => JSON.stringify(detectDevice()), () => "");
  const device = useMemo(() => (key ? (JSON.parse(key) as Device) : null), [key]);
  const [guide, setGuide] = useState<InstallGuide | null>(null);

  const phoneOrMac = !!device && (device.os === "ios" || (device.os === "mac" && device.browser === "safari"));
  return {
    /** Not running as an app yet. */
    available: !!device && !device.installed,
    /** Sure that installing works here, so it is worth suggesting without being asked. */
    suggest: !!device && !device.installed && (!!prompt || phoneOrMac),
    guide,
    closeGuide: () => setGuide(null),
    install: async () => {
      if (!device) return;
      if (!prompt) return setGuide(guideFor(device));
      window.installPrompt = null; // it can be shown once
      window.dispatchEvent(new Event(INSTALL_CHANGED));
      await prompt.prompt();
    },
  };
}
