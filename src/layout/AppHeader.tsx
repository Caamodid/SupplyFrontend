"use client";

import UserDropdown from "@/components/header/UserDropdown";
import { useSidebar } from "@/context/SidebarContext";
import Link from "next/link";
import React, { useState, useEffect, useRef, useCallback } from "react";

const AppHeader: React.FC = () => {
  const [isApplicationMenuOpen, setApplicationMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const { isMobileOpen, toggleSidebar, toggleMobileSidebar } = useSidebar();
  
  const inputRef = useRef<HTMLInputElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  // 1. Sidebar Toggle Logic
  const handleToggle = useCallback(() => {
    if (window.innerWidth >= 1024) {
      toggleSidebar();
    } else {
      toggleMobileSidebar();
    }
  }, [toggleSidebar, toggleMobileSidebar]);

  // 2. Click Outside logic
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 3. Shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
      if (event.key === "Escape") {
        setIsNotificationsOpen(false);
        setApplicationMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full h-18 bg-[#0f172a]/100 border-b border-slate-800 backdrop-blur-md">
      <div className="flex items-center justify-between h-full px-6 lg:px-8">
        
        {/* LEFT SECTION */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleToggle}
            className="flex items-center justify-center w-10 h-10 rounded-xl border border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-white transition-all active:scale-95"
            aria-label="Toggle Sidebar"
          >
            {isMobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>

          <Link href="/" className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 bg-[#6366f1] rounded-lg flex items-center justify-center font-bold text-white shadow-lg">S</div>
            <span className="font-bold text-lg text-white tracking-tight">System</span>
          </Link>

          {/* Search Bar (Desktop) */}
          <div className="hidden lg:block">
            <div className="relative group">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#6366f1] transition-colors">
                <SearchIcon size={18} />
              </span>
              <input
                ref={inputRef}
                type="text"
                placeholder="Search or type command..."
                className="h-10 w-[350px] xl:w-[400px] bg-[#1e293b]/50 rounded-xl border border-slate-700 pl-11 pr-14 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#6366f1]/50 focus:ring-4 focus:ring-[#6366f1]/5 transition-all"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1 items-center pointer-events-none">
                <kbd className="rounded bg-slate-800 border border-slate-700 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">⌘</kbd>
                <kbd className="rounded bg-slate-800 border border-slate-700 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">K</kbd>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex items-center gap-2 md:gap-4">
          
          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className={`relative flex items-center justify-center w-10 h-10 rounded-xl border border-slate-700 transition-all ${
                isNotificationsOpen ? "bg-slate-800 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <BellIcon />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[#ef4444] rounded-full border-2 border-[#0f172a]"></span>
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 mt-3 w-80 bg-[#1e293b] border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-[#0f172a]/30">
                  <h3 className="text-sm font-semibold text-white">Notifications</h3>
                  <span className="text-[10px] bg-[#6366f1]/20 text-[#818cf8] px-2 py-0.5 rounded-full font-bold">3 New</span>
                </div>
                <div className="max-h-[350px] overflow-y-auto">
                  <NotificationItem title="Payment Received" desc="You received $500.00 from Ahmed." time="2m ago" />
                  <NotificationItem title="Security Alert" desc="New login from Chrome on Windows." time="1h ago" />
                  <NotificationItem title="System Update" desc="Version 2.0 is now live." time="5h ago" />
                </div>
                <button className="w-full py-3 text-[11px] font-semibold text-[#818cf8] hover:text-white hover:bg-slate-800 transition-colors border-t border-slate-700">
                  View All Notifications
                </button>
              </div>
            )}
          </div>

          <div className="hidden lg:block border-l border-slate-700 h-6 mx-1"></div>

          <UserDropdown />

          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setApplicationMenuOpen(!isApplicationMenuOpen)}
            className="lg:hidden flex items-center justify-center w-10 h-10 rounded-xl hover:bg-slate-800 text-slate-400 transition-colors"
          >
            <MoreIcon />
          </button>
        </div>
      </div>

      {/* MOBILE DROPDOWN MENU */}
      {isApplicationMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-[#182a0f] border-b border-slate-800 px-4 py-6 lg:hidden animate-in slide-in-from-top duration-300 shadow-2xl">
          <div className="flex flex-col gap-5">
            <div className="relative">
              <input
                type="text"
                placeholder="Search..."
                className="w-full h-11 rounded-xl border border-slate-700 bg-slate-900/50 pl-11 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50"
              />
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                <SearchIcon size={18} />
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 border border-slate-800">
              <span className="text-sm font-medium text-slate-300">Account Settings</span>
              <UserDropdown />
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

// --- Helper Components ---

const NotificationItem = ({ title, desc, time }: { title: string; desc: string; time: string }) => (
  <div className="p-4 border-b border-slate-700/50 cursor-pointer transition-colors group hover:bg-slate-800/50">
    <div className="flex justify-between items-start">
      <p className="text-xs text-slate-200 font-bold group-hover:text-[#818cf8] transition-colors">{title}</p>
      <span className="text-[10px] text-slate-500">{time}</span>
    </div>
    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{desc}</p>
  </div>
);

const SearchIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
);

const BellIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
);

const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
);

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);

const MoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
);

export default AppHeader;