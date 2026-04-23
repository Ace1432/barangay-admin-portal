import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut } from 'lucide-react';

export default function Navbar() {
  const { logout, currentUser } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 shrink-0">
      <div className="text-gray-500 font-medium">
         Welcome back, <span className="text-gray-900">{currentUser?.email || 'Admin'}</span>
      </div>
      
      <div className="flex items-center gap-4">
        <button 
          onClick={() => logout()}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-600 transition-colors"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
