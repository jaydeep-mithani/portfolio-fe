import { useEffect, useState } from "react";
import { tailwindPalette } from "@/constants/palette";

function shuffle(array: string[]) {
  return [...array]
    .map((value) => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
}

// A color for each skill, different on every visit. They're picked after the page loads, so what the
// server sends and what the browser draws first are the same.
export function useSkillColors(skills: string[]) {
  const [colors, setColors] = useState<string[]>([]);

  useEffect(() => {
    const shuffled = shuffle(tailwindPalette);
    setColors(skills.map((_, index) => shuffled[index % shuffled.length]));
  }, [skills]);

  return colors;
}
