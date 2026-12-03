import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "STRIVIQ — By Mohamed Adel",
  description: "Train with Science, Not Myths. A science-based coaching platform.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
