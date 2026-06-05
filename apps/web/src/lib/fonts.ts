import { Onest } from "next/font/google";

const onest = Onest({
  subsets: ["latin", "cyrillic"],
  variable: "--font-onest",
  display: "swap",
});

export const displayFont = onest;
export const bodyFont = onest;
