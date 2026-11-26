import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NearMe Clinic — Find Verified Clinics Near You",
  description: "Search clinics by location and service. Ask the AI assistant for recommendations and submit appointment booking requests.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 antialiased">{children}</body>
    </html>
  );
}
