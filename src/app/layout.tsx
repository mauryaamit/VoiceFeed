import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "VoiceFeed — Listen. Understand. Improve.",
  description:
    "AI customer feedback intelligence for small Indian businesses.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F7F9F8] text-[#172331] font-sans">
        {children}
      </body>
    </html>
  );
}
