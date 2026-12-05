import type { Metadata } from "next";
import { Archivo, Kalam } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const kalam = Kalam({
  variable: "--font-kalam",
  weight: ["400", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Food Pharmer · Health in Schools",
    template: "%s · Food Pharmer Health in Schools",
  },
  description:
    "A free one-hour class by Revant Himatsingka that teaches every child to read a food label. Your teachers run it; we train them online.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${kalam.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
