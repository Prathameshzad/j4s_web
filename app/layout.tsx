import type { Metadata } from "next";
import "./globals.css";
import { DM_Sans } from "next/font/google";

// Brand typeface (same as the mobile app) – exposed as --font-dm-sans for the design tokens.
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});


export const metadata: Metadata = {
  title: "Shiksha Disha - Academic Excellence Portal",
  description: "Comprehensive educational management system for students, parents, and teachers.",
  keywords: [
    "education",
    "school management",
    "college portal",
    "student portal",
    "teacher portal",
    "academic excellence",
    "learning management system",
    "LMS",
    "Shiksha Disha",
    "Just4students"
  ],
  icons: {
    icon: "/justlogo.png",
    shortcut: "/justlogo.png",
    apple: "/justlogo.png",
  },
  openGraph: {
    title: "Shiksha Disha - Academic Excellence Portal",
    description: "Comprehensive educational management system for students, parents, and teachers.",
    images: ["/justlogo.png"],
  },
};

import { AuthProvider } from "./context/AuthContext";
import { ChatProvider } from "./context/ChatContext";
import { NotificationProvider } from "../context/NotificationContext";
import { Toaster } from "react-hot-toast";
import SmoothScroll from "../components/SmoothScroll";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} h-full antialiased`}
      style={{ colorScheme: 'light' }}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <AuthProvider>
          <NotificationProvider>
            <ChatProvider>
              <SmoothScroll>
                {children}
              </SmoothScroll>
              <Toaster position="top-right" />
            </ChatProvider>
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
