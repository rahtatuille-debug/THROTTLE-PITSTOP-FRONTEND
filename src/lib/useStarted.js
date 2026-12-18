"use client";

import { useEffect, useState } from "react";

// False on the server and the first render, true straight after, so an
// opening reveal (letterbox bars, headline lines) plays as the page appears.
export default function useStarted() {
  const [started, setStarted] = useState(false);
  useEffect(() => setStarted(true), []);
  return started;
}
