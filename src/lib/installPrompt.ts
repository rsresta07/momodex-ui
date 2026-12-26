export const INSTALL_CHANGED = "install-changed";

/** Runs before the app (layout.tsx): keeps the browser's install box for our own button. */
export const CATCH_INSTALL_PROMPT = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.installPrompt=e;dispatchEvent(new Event("${INSTALL_CHANGED}"))});addEventListener("appinstalled",function(){window.installPrompt=null;dispatchEvent(new Event("${INSTALL_CHANGED}"))})`;
