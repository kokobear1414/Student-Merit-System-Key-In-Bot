import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Merit System",
  description: "Check and manage student merit points",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
