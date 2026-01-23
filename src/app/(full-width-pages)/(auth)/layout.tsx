import GridShape from "@/components/common/GridShape";
import ThemeTogglerTwo from "@/components/common/ThemeTogglerTwo";
import { ThemeProvider } from "@/context/ThemeContext";
import React from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-white dark:bg-gray-900">
      <ThemeProvider>
        <div className="flex min-h-screen flex-col lg:flex-row">

          {/* LEFT SIDE – AUTH FORM */}
          <div className="flex w-full lg:w-1/2 items-center justify-center px-6 sm:px-10">
            {children}
          </div>

          {/* RIGHT SIDE – INFO PANEL */}
          <div className="relative hidden lg:flex w-1/2 items-center justify-center bg-brand-950 dark:bg-white/5 overflow-hidden">
            {/* Decorative background */}
            <GridShape />

            <div className="relative z-10 max-w-md px-8 text-center">
              <h1 className="mb-4 text-4xl font-semibold text-white">
                Welcome Back 
              </h1>

              <p className="mb-8 text-sm leading-relaxed text-gray-300">
                Access your secure dashboard to manage records, users, and
                system activity efficiently. This platform is built to help
                organizations operate with clarity, control, and confidence.
              </p>

              <div className="grid gap-3 text-sm text-gray-300">
                <div className="flex items-center justify-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                  Secure authentication & access control
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                  Centralized data & user management
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                  Real-time monitoring & insights
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                  Modern, responsive interface
                </div>
              </div>

              <p className="mt-10 text-xs text-gray-400">
                Authorized access only • Secure system environment
              </p>
            </div>
          </div>

          {/* THEME TOGGLER */}
          <div className="fixed bottom-6 right-6 z-50 hidden sm:block">
            <ThemeTogglerTwo />
          </div>
        </div>
      </ThemeProvider>
    </div>
  );
}
