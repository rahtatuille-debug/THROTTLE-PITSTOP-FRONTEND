"use client";

import { useEffect, useState } from "react";

// True once the rev-to-enter intro has gone (or straight away when it isn't
// showing), so an opening reveal plays where the visitor can see it.
export default function useIntroDone() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.loadingScreen === undefined) {
      setDone(true);
      return undefined;
    }
    const observer = new MutationObserver(() => {
      if (root.dataset.loadingScreen === undefined) {
        setDone(true);
        observer.disconnect();
      }
    });
    observer.observe(root, { attributes: true, attributeFilter: ["data-loading-screen"] });
    return () => observer.disconnect();
  }, []);
  return done;
}
