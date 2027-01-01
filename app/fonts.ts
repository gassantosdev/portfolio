import { Hanken_Grotesk, Sora } from "next/font/google";

const sora = Sora({
  subsets: ["latin"],
  weight: "600",
  variable: "--font-sora",
  display: "swap",
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-hanken-grotesk",
  display: "swap",
});

/** Classes do <html> que definem as fontes do site. */
export const fontVariables = `${sora.variable} ${hankenGrotesk.variable}`;
