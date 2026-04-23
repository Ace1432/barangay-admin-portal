import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, Shield } from 'lucide-react';

export default function Sidebar() {
  const links = [
    // FIX: Add `end` prop to Dashboard so "/" doesn't stay active on /residents and /clearance
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} />, end: true },
    { name: 'Residents', path: '/residents', icon: <Users size={20} />, end: false },
    { name: 'Clearance', path: '/clearance', icon: <FileText size={20} />, end: false },
  ];

  return (
    <aside className="w-64 bg-primary-dark text-white flex flex-col h-full shadow-lg shrink-0">
      <div className="p-6 pb-4 border-b border-primary/30">
        <div className="flex items-center gap-3">
          <Shield className="w-9 h-9 text-white shrink-0" />
          <div>
            <h1 className="text-base font-bold leading-tight">Barangay Trinidad</h1>
            <p className="text-xs text-primary-light mt-0.5">Admin Portal</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 mt-4 space-y-1 px-3 py-2">
        {links.map((link) => (
          <NavLink
            key={link.name}
            to={link.path}
            end={link.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm ${
                isActive
                  ? 'bg-white/15 text-white font-semibold shadow-sm'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            {link.icon}
            <span>{link.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-5 text-xs text-white/40 border-t border-primary/30">
        <p className="font-medium text-white/60">Surigao City,</p>
        <p>Surigao del Norte</p>
      </div>
    </aside>
  );
}
