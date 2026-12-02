import React from 'react';
import { StaffUser } from '../types';
import { LogOut, User } from 'lucide-react';
import { ClinicLogo } from './ClinicLogo';

interface HeaderProps {
  user: StaffUser;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand & Shift Info */}
        <div className="flex items-center gap-3">
          <ClinicLogo variant="compact" />
          <div className="hidden md:flex items-center gap-2 pl-3 border-l border-slate-200">
            <span className="text-xs px-2 py-0.5 rounded border font-semibold text-[#0047AB] bg-blue-50 border-blue-200">
              Staff Portal Active
            </span>
          </div>
        </div>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-2.5">
          {/* User Profile Card */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200">
              <User className="w-4 h-4" />
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-slate-900 leading-tight">
                {user.full_name}
              </div>
              <div className="text-[11px] text-slate-500">
                {user.role.toUpperCase()} · {user.department}
              </div>
            </div>
          </div>

          {/* Secure Logout */}
          <button
            onClick={onLogout}
            className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            title="Secure Staff Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
