// components/navigation/Sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, AlertCircle, BarChart3, PlusCircle, UserPlus, Settings, Pill, User } from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: "/issues", label: "Ocorrências", icon: <AlertCircle className="h-4 w-4" /> },
    { href: "/medicamentos", label: "Buscar Medicamentos", icon: <Pill className="h-4 w-4" /> },
    { href: "/perfil", label: "Meu Perfil", icon: <User className="h-4 w-4" /> },
    { href: "/reports", label: "Relatórios & Métricas", icon: <BarChart3 className="h-4 w-4" /> },
    { href: "/report", label: "Relatar Problema", icon: <PlusCircle className="h-4 w-4" /> },
    { href: "/signup", label: "Cadastrar Cidadão", icon: <UserPlus className="h-4 w-4" /> },
  ];

  return (
    <aside className="w-64 h-screen bg-white border-r border-slate-200 flex flex-col justify-between p-4 flex-shrink-0">
      <div className="space-y-6">
        {/* Brand Logo Area */}
        <div className="px-3 py-2 flex items-center space-x-2">
          <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-blue-500/20">
            U
          </div>
          <span className="font-bold text-lg text-slate-900 tracking-tight">UrbanFix</span>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-slate-100 text-slate-900 font-semibold"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Area */}
      <div className="border-t border-slate-100 pt-4 px-2 flex items-center space-x-3 text-slate-400">
        <Settings className="h-4 w-4 hover:text-slate-600 cursor-pointer transition" />
        <span className="text-xs font-semibold text-slate-400 select-none">Painel Cidadão v1.0</span>
      </div>
    </aside>
  );
}
