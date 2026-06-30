// components/navigation/Navbar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { User, Bell, Search, MapPin, Award } from "lucide-react";
import { getUserProfile, UserProfile } from "@/lib/points";

export function Navbar() {
  const pathname = usePathname();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    setProfile(getUserProfile());

    const handleUpdate = () => {
      setProfile(getUserProfile());
    };

    window.addEventListener("pointsUpdated", handleUpdate);
    return () => {
      window.removeEventListener("pointsUpdated", handleUpdate);
    };
  }, []);

  // Get display page title based on path
  const getPageTitle = () => {
    switch (pathname) {
      case "/": return "Painel Geral";
      case "/report": return "Denunciar Ocorrência";
      case "/reports": return "Relatórios Estatísticos";
      case "/signup": return "Cadastro de Cidadão";
      case "/issues": return "Mapa & Ocorrências";
      case "/medicamentos": return "Buscar Medicamentos";
      case "/perfil": return "Meu Perfil de Contribuição";
      default: return "UrbanFix";
    }
  };

  const getBadgeStyle = (badge?: string) => {
    switch (badge) {
      case "Guardião da Cidade":
        return "bg-amber-100 text-amber-700 border-amber-300 font-bold";
      case "Fiscal do Bairro":
        return "bg-blue-100 text-blue-700 border-blue-300 font-bold";
      default:
        return "bg-slate-100 text-slate-700 border-slate-350";
    }
  };

  return (
    <header className="w-full bg-white border-b border-slate-200 h-16 px-6 flex justify-between items-center shadow-sm">
      
      {/* Search Bar / Context title */}
      <div className="flex items-center space-x-4">
        <h2 className="text-base font-bold text-slate-800 tracking-tight select-none">
          {getPageTitle()}
        </h2>
        <div className="hidden sm:flex items-center space-x-1.5 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1 text-slate-400">
          <Search className="h-3.5 w-3.5" />
          <input 
            type="text" 
            placeholder="Pesquisar no sistema..." 
            className="bg-transparent border-none text-xs text-slate-700 outline-none w-48 placeholder-slate-400 p-0 focus:ring-0"
          />
        </div>
      </div>

      {/* Navigation Icons & Profile */}
      <div className="flex items-center space-x-4">
        
        {/* City Indicator Badge */}
        <div className="hidden md:flex items-center space-x-1 text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-200 rounded-full px-3 py-1">
          <MapPin className="h-3 w-3 text-blue-600" />
          <span>São Paulo - SP</span>
        </div>

        {/* Dynamic points tracker widget in header */}
        {profile && (
          <Link href="/perfil" className="flex items-center space-x-1 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 hover:border-blue-300 rounded-lg px-2.5 py-1 transition group">
            <Award className="h-3.5 w-3.5 text-blue-600 group-hover:scale-110 transition" />
            <span className="text-[11px] font-bold text-slate-700">{profile.points} pts</span>
          </Link>
        )}

        {/* Notifications Icon */}
        <button className="text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-slate-50 transition relative">
          <Bell className="h-4.5 w-4.5" />
          <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        {/* Separator */}
        <div className="h-6 w-[1px] bg-slate-200" />

        {/* User Profile Trigger */}
        <Link href="/perfil" className="flex items-center space-x-2.5 cursor-pointer group">
          <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 group-hover:bg-slate-200 transition relative">
            <User className="h-4 w-4" />
            {profile && profile.badge === "Guardião da Cidade" && (
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
            )}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-slate-800 group-hover:text-slate-900 leading-tight">
              {profile?.name || "Luís Silva"}
            </p>
            <div className="flex items-center space-x-1 mt-0.5">
              <span className={`text-[8px] px-1 py-0.2 rounded border uppercase tracking-wider ${getBadgeStyle(profile?.badge)}`}>
                {profile?.badge || "Fiscal do Bairro"}
              </span>
            </div>
          </div>
        </Link>

      </div>

    </header>
  );
}
