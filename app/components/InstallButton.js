"use client";

import { useEffect, useState } from "react";

/** Shows an "Install app" button when the browser says this site can be installed. */
export default function InstallButton() {
  const [evt, setEvt] = useState(null);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setEvt(e);
    };
    const onInstalled = () => setEvt(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!evt) return null;
  return (
    <button
      className="btn btn--ghost"
      onClick={async () => {
        evt.prompt();
        await evt.userChoice;
        setEvt(null);
      }}
    >
      Install app
    </button>
  );
}
