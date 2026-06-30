// app/perfil/page.tsx
"use client";

import { useState, useEffect } from "react";
import { 
  Award, 
  Calendar, 
  ChevronRight, 
  Trophy, 
  TrendingUp, 
  User, 
  Mail, 
  FileText, 
  RefreshCw, 
  CheckCircle2, 
  ShieldAlert, 
  History,
  Edit2,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  getUserProfile, 
  saveUserProfile, 
  getBadgeForPoints, 
  getLeaderboard, 
  UserProfile, 
  BADGES 
} from "@/lib/points";

export default function PerfilPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState("");
  const [notif, setNotif] = useState<string | null>(null);

  useEffect(() => {
    loadData();

    const handleUpdate = () => {
      loadData();
    };

    window.addEventListener("pointsUpdated", handleUpdate);
    return () => {
      window.removeEventListener("pointsUpdated", handleUpdate);
    };
  }, []);

  const loadData = () => {
    const p = getUserProfile();
    setProfile(p);
    setNewName(p.name);
    setLeaderboard(getLeaderboard());
  };

  const showNotification = (msg: string) => {
    setNotif(msg);
    setTimeout(() => {
      setNotif(null);
    }, 4500);
  };

  // Helper to calculate progress to next level
  const getProgressToNextLevel = (points: number) => {
    if (points < 100) {
      return {
        percent: (points / 100) * 100,
        nextBadge: BADGES.FISCAL,
        pointsNeeded: 100 - points,
      };
    } else if (points < 300) {
      return {
        percent: ((points - 100) / 200) * 100,
        nextBadge: BADGES.GUARDIAO,
        pointsNeeded: 300 - points,
      };
    } else {
      return {
        percent: 100,
        nextBadge: "Nível Máximo",
        pointsNeeded: 0,
      };
    }
  };

  // Calculates today's points for the Daily Cap indicator
  const getTodayPoints = (p: UserProfile) => {
    const todayStr = new Date().toLocaleDateString("pt-BR");
    const todayTransactions = p.transactions.filter(
      (t) => t.date.startsWith(todayStr) && t.type === "positive"
    );
    const sum = todayTransactions.reduce((acc, t) => acc + t.points, 0);
    return sum;
  };

  const handleUpdateName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !newName.trim()) return;

    const updated = {
      ...profile,
      name: newName.trim()
    };
    saveUserProfile(updated);
    setIsEditingName(false);
    showNotification("Nome de perfil atualizado com sucesso!");
  };

  const handleResetProfile = () => {
    if (confirm("Deseja realmente resetar sua pontuação e histórico de perfil para as configurações padrões?")) {
      localStorage.removeItem("urbanfix_user_profile");
      loadData();
      showNotification("Histórico de perfil reiniciado para os valores padrão de teste.");
    }
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-slate-500">
        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
        <span>Carregando Perfil...</span>
      </div>
    );
  }

  const progress = getProgressToNextLevel(profile.points);
  const todayPoints = getTodayPoints(profile);
  const dailyCapPercent = Math.min(100, (todayPoints / 100) * 100);

  const getBadgeIcon = (badgeName: string) => {
    switch (badgeName) {
      case "Guardião da Cidade":
        return <Trophy className="h-6 w-6 text-amber-500" />;
      case "Fiscal do Bairro":
        return <Award className="h-6 w-6 text-blue-500" />;
      default:
        return <User className="h-6 w-6 text-slate-500" />;
    }
  };

  const getBadgeStyle = (badgeName: string) => {
    switch (badgeName) {
      case "Guardião da Cidade":
        return "bg-amber-50 text-amber-800 border-amber-250 font-extrabold";
      case "Fiscal do Bairro":
        return "bg-blue-50 text-blue-800 border-blue-200 font-extrabold";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200 font-bold";
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 animate-in fade-in duration-300">
      
      {/* Toast Notification */}
      {notif && (
        <div className="fixed top-4 right-4 z-50 p-4 rounded-lg bg-slate-900 border border-emerald-500/30 text-white text-xs font-semibold shadow-xl flex items-center gap-2.5 animate-in slide-in-from-right-5 pointer-events-auto">
          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
          <span>{notif}</span>
        </div>
      )}

      {/* Profile Header Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center space-x-4">
          <div className="h-16 w-16 rounded-full bg-slate-100 border-2 border-slate-200 flex items-center justify-center text-slate-500 relative flex-shrink-0">
            <User className="h-8 w-8" />
            <div className="absolute -bottom-1 -right-1 p-1 bg-white border border-slate-200 rounded-full">
              {getBadgeIcon(profile.badge)}
            </div>
          </div>

          <div className="text-left space-y-1">
            {isEditingName ? (
              <form onSubmit={handleUpdateName} className="flex items-center space-x-2">
                <Input 
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="h-8 w-48 text-sm font-semibold bg-slate-50 text-slate-950 focus:ring-slate-900"
                  maxLength={30}
                  required
                />
                <Button type="submit" className="bg-slate-900 hover:bg-slate-800 h-8 px-2.5 border-none">
                  <Check className="h-3.5 w-3.5" />
                </Button>
                <Button 
                  type="button" 
                  onClick={() => setIsEditingName(false)} 
                  className="bg-white border border-slate-200 text-slate-650 h-8 px-2.5"
                >
                  Cancelar
                </Button>
              </form>
            ) : (
              <h1 className="text-xl font-bold text-slate-950 flex items-center gap-2">
                <span>{profile.name}</span>
                <button 
                  onClick={() => setIsEditingName(true)} 
                  className="text-slate-400 hover:text-slate-700 p-0.5 rounded transition"
                  title="Editar Nome de Perfil"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </h1>
            )}
            
            <p className="text-xs text-slate-400 flex items-center gap-3">
              <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {profile.email}</span>
              <span className="text-slate-200">|</span>
              <span>CPF: ***.***.789-00</span>
            </p>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap self-stretch sm:self-auto justify-end">
          <Button 
            onClick={handleResetProfile}
            className="bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 font-medium text-xs shadow-sm flex items-center gap-1.5 h-9"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Resetar Progresso</span>
          </Button>
        </div>
      </section>

      {/* Grid: Badging, Points progress & Daily Cap limits */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Points */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3 flex flex-col justify-between text-left">
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pontuação Geral</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1 flex items-baseline gap-1">
              <span>{profile.points}</span>
              <span className="text-sm font-semibold text-slate-400">pontos acumulados</span>
            </p>
          </div>
          <div className={`p-3 rounded-lg border text-xs flex items-center space-x-2.5 ${getBadgeStyle(profile.badge)}`}>
            {getBadgeIcon(profile.badge)}
            <div>
              <p className="font-extrabold">Selo: {profile.badge}</p>
              <p className="text-[10px] text-slate-500 font-normal leading-tight mt-0.5">
                {profile.badge === "Guardião da Cidade" 
                  ? "Parabéns! Você alcançou o nível mais alto de reconhecimento público."
                  : profile.badge === "Fiscal do Bairro"
                  ? "Sua contribuição é notável e você fiscaliza ativamente a região."
                  : "Comece a registrar problemas e apoiar para expandir seu reconhecimento."}
              </p>
            </div>
          </div>
        </div>

        {/* Level Progression */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 text-left flex flex-col justify-between">
          <div className="space-y-1.5">
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Próximo Selo de Reconhecimento</p>
            <div className="flex justify-between items-baseline mt-1 text-xs">
              <span className="font-bold text-slate-800">{profile.badge}</span>
              <span className="font-semibold text-slate-550 flex items-center gap-0.5">
                <span>para {progress.nextBadge}</span>
                <ChevronRight className="h-3 w-3" />
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-500" 
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            {progress.pointsNeeded > 0 ? (
              <p className="text-[11px] text-slate-500 font-medium">
                Faltam <strong className="text-blue-600">{progress.pointsNeeded} pontos</strong> para subir de categoria.
              </p>
            ) : (
              <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                <Check className="h-3.5 w-3.5" /> Nível máximo do perfil comunitário atingido!
              </p>
            )}
          </div>
        </div>

        {/* Daily Cap Progress bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 text-left flex flex-col justify-between">
          <div className="space-y-1">
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <span>Engajamento Diário</span>
              <span className="text-[9px] bg-slate-100 text-slate-450 border border-slate-200 px-1.5 rounded-full lowercase font-normal select-none">Teto Ativo</span>
            </p>
            <div className="flex justify-between items-baseline mt-1">
              <p className="text-2xl font-bold text-slate-900">{todayPoints} / 100</p>
              <span className="text-xs font-semibold text-slate-450">pts hoje</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${
                  todayPoints >= 100 ? "bg-red-500" : todayPoints > 70 ? "bg-amber-500" : "bg-emerald-500"
                }`}
                style={{ width: `${dailyCapPercent}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-450 leading-normal">
              Regra de Cap Diário: Máximo de <strong>100 pontos</strong> por dia para garantir a legitimidade e evitar abusos no ranking de relevância.
            </p>
          </div>
        </div>

      </section>

      {/* Main Layout: Left = Statement, Right = Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Points Statement (Spans 2/3) */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-2 space-y-4 text-left">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <History className="h-5 w-5 text-blue-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-950 uppercase tracking-wider">Extrato Detalhado de Contribuição</h2>
              <p className="text-[10px] text-slate-450">Auditoria completa de pontos creditados e estornados do perfil.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            {profile.transactions.length === 0 ? (
              <p className="text-center py-8 text-slate-400 text-xs italic">Nenhuma ação registrada no histórico.</p>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-450 text-[10px] font-bold uppercase pb-2">
                    <th className="pb-2 font-semibold">Data / Hora</th>
                    <th className="pb-2 font-semibold">Ação / Gatilho</th>
                    <th className="pb-2 font-semibold">Detalhamento</th>
                    <th className="pb-2 font-semibold text-right">Pontuação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-650 font-medium">
                  {profile.transactions.map((t) => {
                    const isPositive = t.type === "positive";
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/50 transition">
                        <td className="py-3 text-slate-400 text-[11px] whitespace-nowrap">{t.date}</td>
                        <td className="py-3 font-semibold text-slate-800">
                          <span className="flex items-center gap-1.5">
                            <span className={`h-1.5 w-1.5 rounded-full ${isPositive ? "bg-emerald-500" : "bg-red-500"}`} />
                            <span>{t.action}</span>
                          </span>
                        </td>
                        <td className="py-3 text-slate-500 max-w-[200px] truncate" title={t.details}>
                          {t.details}
                        </td>
                        <td className={`py-3 text-right font-extrabold text-[13px] ${isPositive ? "text-emerald-600" : "text-red-500"}`}>
                          {isPositive ? `+${t.points}` : `-${t.points}`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Leaderboard Ranking (Spans 1/3) */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 text-left">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <Trophy className="h-5 w-5 text-amber-500" />
            <div>
              <h2 className="text-sm font-bold text-slate-950 uppercase tracking-wider">Painel de Líderes do Bairro</h2>
              <p className="text-[10px] text-slate-450">Cidadãos mais ativos de Pinheiros este mês.</p>
            </div>
          </div>

          <div className="space-y-2">
            {leaderboard.map((item, index) => {
              const rank = index + 1;
              const isMe = item.isCurrentUser;
              
              let rankStyle = "bg-slate-100 text-slate-700";
              if (rank === 1) rankStyle = "bg-amber-100 text-amber-800 font-extrabold border border-amber-300";
              else if (rank === 2) rankStyle = "bg-slate-200 text-slate-800 font-extrabold border border-slate-350";
              else if (rank === 3) rankStyle = "bg-amber-50 text-amber-700 font-extrabold border border-amber-200";

              return (
                <div 
                  key={item.name + rank}
                  className={`flex items-center justify-between p-2.5 rounded-lg border text-xs transition ${
                    isMe 
                      ? "bg-blue-50/70 border-blue-300 shadow-sm" 
                      : "bg-slate-50/50 border-slate-150"
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    {/* Rank Badge */}
                    <span className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] shrink-0 ${rankStyle}`}>
                      {rank}º
                    </span>
                    
                    <div className="truncate text-left">
                      <p className={`font-bold truncate ${isMe ? "text-blue-800" : "text-slate-800"}`}>
                        {item.name} {isMe && <span className="text-[9px] font-normal text-blue-500 font-medium">(Você)</span>}
                      </p>
                      <p className="text-[9.5px] text-slate-400 truncate">{item.badge}</p>
                    </div>
                  </div>

                  <span className="font-extrabold text-slate-850 shrink-0">{item.points} pts</span>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-center text-[10px] text-slate-500 leading-normal">
            <TrendingUp className="h-4 w-4 text-slate-400 mx-auto mb-1" />
            <span>Colabore ativamente validando problemas urbanos para subir no ranking mensal da subprefeitura!</span>
          </div>
        </section>

      </div>

    </div>
  );
}
