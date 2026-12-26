import type { Messaging } from "firebase/messaging";
import { getPushConfig, subscribePush, unsubscribePush } from "@/lib/api";
import { detectDevice } from "./device";

const TOKEN = "momodex-push-token";
const SYNCED = "momodex-push-synced-at";
const RESYNC_MS = 15 * 60_000;
const SIGN_OUT_WAIT_MS = 4_000;

export type PushState = "on" | "off" | "blocked" | "needs-install" | "unsupported";

export function pushState(): PushState {
  if (typeof window === "undefined") return "off";
  if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) {
    const { os, installed } = detectDevice();
    return os === "ios" && !installed ? "needs-install" : "unsupported";
  }
  if (Notification.permission === "denied") return "blocked";
  return Notification.permission === "granted" && localStorage.getItem(TOKEN) ? "on" : "off";
}

/** Firebase is loaded only on devices that use notifications. */
async function connect(): Promise<{ messaging: Messaging; vapidKey: string }> {
  const [{ enabled, config }, app, fcm] = await Promise.all([getPushConfig(), import("firebase/app"), import("firebase/messaging")]);
  if (!enabled) throw new Error("Notifications are not set up on the server.");
  if (!(await fcm.isSupported())) throw new Error("This browser cannot receive notifications.");
  const firebase = app.getApps()[0] ?? app.initializeApp({
    apiKey: config.api_key,
    projectId: config.project_id,
    messagingSenderId: config.messaging_sender_id,
    appId: config.app_id,
  });
  return { messaging: fcm.getMessaging(firebase), vapidKey: config.vapid_key };
}

function deviceType(): string {
  const { os, installed } = detectDevice();
  const phone = os === "ios" || os === "android" ? `${os}-` : "";
  return phone + (installed ? "pwa" : "web");
}

/** Gets this device's Firebase token and gives it to the API. */
async function register(): Promise<void> {
  const { messaging, vapidKey } = await connect();
  const { getToken } = await import("firebase/messaging");
  // With our own worker passed in, Firebase does not add a second one.
  const token = await getToken(messaging, { vapidKey, serviceWorkerRegistration: await navigator.serviceWorker.ready });
  const before = localStorage.getItem(TOKEN);
  if (before && before !== token) await unsubscribePush(before).catch(() => {}); // or everything arrives twice
  await subscribePush(token, deviceType());
  localStorage.setItem(TOKEN, token);
  localStorage.setItem(SYNCED, String(Date.now()));
}

/** Must be called straight from a tap: iPhones refuse a permission question that comes later. */
export async function turnOnPush(): Promise<PushState> {
  const permission = await Notification.requestPermission();
  if (permission === "granted") await register();
  return pushState();
}

export async function turnOffPush(): Promise<void> {
  const token = localStorage.getItem(TOKEN);
  if (!token) return;
  localStorage.removeItem(TOKEN);
  localStorage.removeItem(SYNCED);
  await unsubscribePush(token).catch(() => {}); // the API also drops a token Firebase no longer knows
  try {
    const { messaging } = await connect();
    await (await import("firebase/messaging")).deleteToken(messaging);
  } catch {
    // Offline: the API was told, or drops the device later.
  }
}

/** The next person on this device must not get your notifications. A slow network never blocks signing out. */
export const forgetDevice = (): Promise<void> =>
  Promise.race([turnOffPush(), new Promise<void>((done) => setTimeout(done, SIGN_OUT_WAIT_MS))]);

/** Keeps the API's copy of the token fresh while notifications are on. Never asks for permission. */
export async function syncPush(force = false): Promise<void> {
  if (pushState() !== "on") return;
  if (!force && Date.now() - Number(localStorage.getItem(SYNCED) ?? 0) < RESYNC_MS) return;
  await register().catch(() => {}); // offline: the next visit tries again
}

/** Readable reason for a failed turn-on. */
export function pushError(err: unknown): string {
  console.warn("Push could not be turned on:", err);
  const text = err instanceof Error ? err.message : "";
  if (/push service|registration failed/i.test(text)) {
    return "This browser blocks push messages. In Brave, turn on “Use Google services for push messaging” and restart it.";
  }
  if (/vapid|applicationServerKey|api.?key|installations|token-subscribe/i.test(text)) {
    return "Firebase refused this app. Check the FIREBASE_WEB_* values on the server.";
  }
  return text.startsWith("This browser") || text.startsWith("Notifications") ? text : "Could not turn notifications on. Try again.";
}
