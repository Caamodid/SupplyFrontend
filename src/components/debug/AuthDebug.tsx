// components/debug/AuthDebug.tsx
"use client";

import React from 'react';
import { useAuth } from '@/context/AuthContext';

export default function AuthDebug() {
  const { user, isAuthenticated, isLoading, debugState } = useAuth();

  return (
    <div className="fixed bottom-4 right-4 bg-gray-900 text-white p-4 rounded-lg shadow-lg z-50 max-w-md">
      <h3 className="font-bold mb-2">Auth Debug Panel</h3>
      <div className="space-y-1 text-sm">
        <div>Loading: {isLoading ? 'Yes' : 'No'}</div>
        <div>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</div>
        <div>User: {user ? JSON.stringify(user, null, 2) : 'null'}</div>
        <div>User Role: {user?.role || 'none'}</div>
        <div>LocalStorage User: {typeof window !== 'undefined' ? localStorage.getItem('user') || 'empty' : 'n/a'}</div>
      </div>
      <button
        onClick={debugState}
        className="mt-2 px-3 py-1 bg-blue-500 hover:bg-blue-600 rounded text-xs"
      >
        Console Log State
      </button>
      <button
        onClick={() => {
          localStorage.clear();
          window.location.reload();
        }}
        className="mt-2 ml-2 px-3 py-1 bg-red-500 hover:bg-red-600 rounded text-xs"
      >
        Clear Storage & Reload
      </button>
    </div>
  );
}