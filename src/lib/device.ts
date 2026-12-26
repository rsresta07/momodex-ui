/** What installing and push need to know about this device. */
export interface Device {
  os: "ios" | "android" | "mac" | "other";
  browser: "safari" | "chromium" | "firefox" | "in-app" | "other";
  /** Opened from its icon, as an installed app. */
  installed: boolean;
}

export function detectDevice(): Device {
  const nav = navigator as Navigator & { standalone?: boolean };
  const ua = nav.userAgent;
  // An iPad says it is a Mac, but Macs have no touch screen.
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && nav.maxTouchPoints > 1);
  const os = ios ? "ios" : /Android/i.test(ua) ? "android" : /Macintosh/i.test(ua) ? "mac" : "other";

  let browser: Device["browser"] = "other";
  if (/FBAN|FBAV|Instagram|musical_ly|TikTok|Line\/|MicroMessenger|Snapchat|GSA\//i.test(ua)) browser = "in-app";
  else if (/Firefox|FxiOS/i.test(ua)) browser = "firefox";
  else if (/Chrome|Chromium|CriOS|Edg/i.test(ua)) browser = "chromium";
  else if (/Safari/i.test(ua)) browser = "safari";

  return { os, browser, installed: window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true };
}
