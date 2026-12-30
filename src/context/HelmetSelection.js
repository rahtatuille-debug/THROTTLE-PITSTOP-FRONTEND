"use client";

import { createContext, useContext, useState } from "react";

// Shares the chosen colourway and size between the helmet gallery (left
// column) and the options + Add to bag panel (right column).
const HelmetSelectionContext = createContext(null);

export function HelmetSelectionProvider({ colourways, children }) {
  const [colourIndex, setColourIndex] = useState(0);
  const [size, setSize] = useState("");
  const colour = colourways[colourIndex] || colourways[0];

  function chooseColour(index) {
    setColourIndex(index);
    // Keep the size if the new colourway comes in it, otherwise make them pick again.
    const sizes = colourways[index]?.sizes || [];
    if (!sizes.includes(size)) setSize("");
  }

  const value = { colourways, colourIndex, colour, chooseColour, size, setSize };
  return <HelmetSelectionContext.Provider value={value}>{children}</HelmetSelectionContext.Provider>;
}

export function useHelmetSelection() {
  return useContext(HelmetSelectionContext);
}
