// app/page.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  CheckCircle2, 
  Clock, 
  MapPin, 
  PlusCircle, 
  ThumbsUp, 
  TrendingUp, 
  Users, 
  Wrench, 
  FileText,
  Accessibility,
  Flame,
  Droplet,
  Trash2,
  Car,
  Waves,
  HelpCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface AuditLogEntry {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  notes?: string;
}

interface Comment {
  id: string;
  author: string;
  role: "citizen" | "authority";
  text: string;
  timestamp: string;
}

interface MockReport {
  id: string;
  category: string;
  address: string;
  position?: { lat: number; lng: number } | null;
  description: string;
  urgency: "Baixa" | "Média" | "Alta";
  status: "Em análise" | "Em andamento" | "Resolvida" | "Rejeitada" | "Info requerida" | "Agrupada" | "Equipe Acionada" | "Em Execução";
  supports: number;
  supported: boolean;
  isAnonymous: boolean;
  protocol: string;
  date: string;
  imageUrl?: string;
  originalSizeText?: string;
  compressedSizeText?: string;
  reductionText?: string;
  comments: Comment[];
  followers: string[];
  assignedTech?: string;
  bairro: string;
  resolutionImageUrl?: string;
  metadata?: {
    captureDate: string;
    fileType: string;
    resolution: string;
    device: string;
  };
  auditLog: AuditLogEntry[];
}

// Icon helper function based on category name
const getCategoryIcon = (category: string) => {
  switch (category) {
    case "Saneamento Básico":
      return <Droplet className="h-4 w-4 text-blue-500" />;
    case "Ausência de rampas / Acessibilidade":
      return <Accessibility className="h-4 w-4 text-purple-500" />;
    case "Iluminação Pública":
      return <Flame className="h-4 w-4 text-amber-500" />;
    case "Buraco na Via / Asfalto":
      return <Wrench className="h-4 w-4 text-slate-500" />;
    case "Coleta / Descarte de Lixo":
      return <Trash2 className="h-4 w-4 text-emerald-500" />;
    case "Mobilidade Urbana":
      return <Car className="h-4 w-4 text-indigo-500" />;
    case "Alagamento / Enchentes":
      return <Waves className="h-4 w-4 text-cyan-500" />;
    default:
      return <HelpCircle className="h-4 w-4 text-slate-400" />;
  }
};

const SEED_REPORTS: MockReport[] = [
  {
    id: "1",
    category: "Saneamento Básico",
    address: "Rua das Flores, 450 - Bairro Novo, São Paulo - SP",
    position: { lat: -23.5615, lng: -46.6620 },
    description: "Vazamento constante de água limpa na calçada há mais de uma semana, dificultando a passagem dos pedestres.",
    urgency: "Alta",
    status: "Em análise",
    supports: 49,
    supported: false,
    isAnonymous: true,
    protocol: "URB-20260607-3918",
    date: "Ontem, 14:32",
    comments: [
      {
        id: "c1",
        author: "Carlos Santos",
        role: "citizen",
        text: "Esse vazamento está infiltrando na garagem do condomínio ao lado. Muito perigoso!",
        timestamp: "07/06/2026 15:00"
      },
      {
        id: "c2",
        author: "Ana Oliveira",
        role: "citizen",
        text: "Sim! Já liguei na prefeitura duas vezes e eles disseram que a Sabesp viria. Até agora nada.",
        timestamp: "07/06/2026 16:30"
      }
    ],
    followers: [],
    assignedTech: "",
    bairro: "Bairro Novo",
    resolutionImageUrl: "",
    auditLog: [
      {
        id: "1",
        action: "Ocorrência criada e enviada",
        user: "Cidadão Anônimo",
        timestamp: "07/06/2026 14:32:00"
      }
    ]
  },
  {
    id: "2",
    category: "Saneamento Básico",
    address: "Rua das Flores, 458 - Bairro Novo, São Paulo - SP",
    position: { lat: -23.5616, lng: -46.6621 },
    description: "Vazamento de esgoto estourado na mesma calçada próximo ao bueiro do número 450. Mau cheiro forte no local.",
    urgency: "Alta",
    status: "Em análise",
    supports: 12,
    supported: false,
    isAnonymous: false,
    protocol: "URB-20260607-4829",
    date: "Ontem, 15:10",
    comments: [],
    followers: [],
    assignedTech: "",
    bairro: "Bairro Novo",
    resolutionImageUrl: "",
    auditLog: [
      {
        id: "1",
        action: "Ocorrência criada e enviada",
        user: "Cidadão Identificado",
        timestamp: "07/06/2026 15:10:00"
      }
    ]
  },
  {
    id: "3",
    category: "Iluminação Pública",
    address: "Av. Paulista, 1200 - Centro, São Paulo - SP",
    position: { lat: -23.5613, lng: -46.6565 },
    description: "Três postes consecutivos com lâmpadas apagadas em frente ao Shopping Cidade São Paulo, gerando muita insegurança.",
    urgency: "Média",
    status: "Em andamento",
    supports: 18,
    supported: false,
    isAnonymous: true,
    protocol: "URB-20260606-2015",
    date: "Há 2 dias, 20:15",
    comments: [
      {
        id: "c3",
        author: "Mariana Costa",
        role: "citizen",
        text: "Fica muito perigoso caminhar por aqui depois das 22h. A iluminação de LED está apagada em três postes seguidos.",
        timestamp: "06/06/2026 21:00"
      },
      {
        id: "c4",
        author: "Ilume SP (Oficial)",
        role: "authority",
        text: "Prezada Mariana, a equipe de reparos de iluminação pública da concessionária parceira foi notificada. A manutenção corretiva dos postes está programada para ocorrer em até 48 horas.",
        timestamp: "07/06/2026 09:45"
      }
    ],
    followers: [],
    assignedTech: "",
    bairro: "Centro",
    resolutionImageUrl: "",
    auditLog: [
      {
        id: "1",
        action: "Ocorrência criada e enviada",
        user: "Cidadão Anônimo",
        timestamp: "06/06/2026 20:15:00"
      },
      {
        id: "2",
        action: "Ocorrência aprovada e enviada para a Secretaria Municipal de Serviços Urbanos (SMSU)",
        user: "Moderador (Você)",
        timestamp: "07/06/2026 09:30:00",
        notes: "Encaminhado para a equipe de manutenção de postes."
      }
    ]
  },
  {
    id: "4",
    category: "Coleta / Descarte de Lixo",
    address: "Av. Atlântica, 500 - Copacabana, Rio de Janeiro - RJ",
    position: { lat: -22.9691, lng: -43.1873 },
    description: "Acúmulo irregular de sacos de lixo e entulhos na calçada em área residencial.",
    urgency: "Baixa",
    status: "Em análise",
    supports: 7,
    supported: false,
    isAnonymous: true,
    protocol: "URB-20260605-0912",
    date: "Há 5 dias, 09:12",
    comments: [],
    followers: [],
    assignedTech: "",
    bairro: "Copacabana",
    resolutionImageUrl: "",
    auditLog: [
      {
        id: "1",
        action: "Ocorrência criada e enviada",
        user: "Cidadão Anônimo",
        timestamp: "05/06/2026 09:12:00"
      }
    ]
  },
  {
    id: "5",
    category: "Buraco na Via / Asfalto",
    address: "Av. Rebouças, 2500 - Pinheiros, São Paulo - SP",
    position: { lat: -23.5658, lng: -46.6850 },
    description: "Cratera enorme no meio da faixa da esquerda da Av. Rebouças. Vários carros já estouraram pneus aqui.",
    urgency: "Alta",
    status: "Em andamento",
    supports: 52,
    supported: false,
    isAnonymous: false,
    protocol: "URB-20260604-1290",
    date: "Há 6 dias, 08:30",
    comments: [],
    followers: [],
    assignedTech: "",
    bairro: "Pinheiros",
    resolutionImageUrl: "",
    auditLog: [
      {
        id: "1",
        action: "Ocorrência criada e enviada",
        user: "Cidadão Identificado",
        timestamp: "04/06/2026 08:30:00"
      }
    ]
  },
  {
    id: "6",
    category: "Buraco na Via / Asfalto",
    address: "Rua dos Pinheiros, 850 - Pinheiros, São Paulo - SP",
    position: { lat: -23.5662, lng: -46.6835 },
    description: "Buraco profundo na faixa de pedestres, atrapalhando a travessia e colocando idosos em risco de queda.",
    urgency: "Alta",
    status: "Resolvida",
    supports: 34,
    supported: false,
    isAnonymous: false,
    protocol: "URB-20260610-1049",
    date: "10/06/2026",
    comments: [],
    followers: [],
    assignedTech: "Carlos Silveira",
    bairro: "Pinheiros",
    resolutionImageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=400&q=80",
    auditLog: [
      {
        id: "1",
        action: "Ocorrência criada e enviada",
        user: "Cidadão Identificado",
        timestamp: "10/06/2026 09:00:00"
      },
      {
        id: "2",
        action: "Ocorrência aprovada e encaminhada para a Secretaria de Infraestrutura Urbana e Obras (SIURB)",
        user: "Moderador (Você)",
        timestamp: "11/06/2026 10:15:00",
        notes: "Homologado para reparo asfáltico."
      },
      {
        id: "3",
        action: "Ocorrência resolvida",
        user: "Operador SIURB",
        timestamp: "13/06/2026 15:30:00",
        notes: "Buraco tapado e asfalto nivelado."
      }
    ]
  },
  {
    id: "7",
    category: "Iluminação Pública",
    address: "Rua Mourato Coelho, 120 - Pinheiros, São Paulo - SP",
    position: { lat: -23.5630, lng: -46.6890 },
    description: "Poste piscando a noite inteira, gerando perturbação e escuridão alternada na via pública.",
    urgency: "Média",
    status: "Resolvida",
    supports: 15,
    supported: false,
    isAnonymous: true,
    protocol: "URB-20260605-2201",
    date: "05/06/2026",
    comments: [],
    followers: [],
    assignedTech: "José Souza",
    bairro: "Pinheiros",
    resolutionImageUrl: "",
    auditLog: [
      {
        id: "1",
        action: "Ocorrência criada e enviada",
        user: "Cidadão Anônimo",
        timestamp: "05/06/2026 19:30:00"
      },
      {
        id: "2",
        action: "Ocorrência aprovada e encaminhada para a Secretaria Municipal de Serviços Urbanos (SMSU)",
        user: "Moderador (Você)",
        timestamp: "06/06/2026 08:45:00"
      },
      {
        id: "3",
        action: "Ocorrência resolvida",
        user: "Operador SMSU",
        timestamp: "07/06/2026 18:20:00",
        notes: "Lâmpada de vapor de sódio substituída por luminária LED."
      }
    ]
  },
  {
    id: "8",
    category: "Mobilidade Urbana",
    address: "Av. Vital Brasil, 1500 - Butantã, São Paulo - SP",
    position: { lat: -23.5721, lng: -46.7112 },
    description: "Sinalização de trânsito vertical caída na calçada, impedindo a visualização dos motoristas na conversão.",
    urgency: "Alta",
    status: "Resolvida",
    supports: 22,
    supported: false,
    isAnonymous: false,
    protocol: "URB-20260608-8871",
    date: "08/06/2026",
    comments: [],
    followers: [],
    assignedTech: "Equipe CET",
    bairro: "Butantã",
    resolutionImageUrl: "",
    auditLog: [
      {
        id: "1",
        action: "Ocorrência criada e enviada",
        user: "Cidadão Identificado",
        timestamp: "08/06/2026 07:15:00"
      },
      {
        id: "2",
        action: "Ocorrência aprovada e encaminhada para a Secretaria Municipal de Mobilidade e Trânsito (SMT)",
        user: "Moderador (Você)",
        timestamp: "08/06/2026 14:00:00",
        notes: "Enviado à CET para reposição de placa."
      },
      {
        id: "3",
        action: "Ocorrência resolvida",
        user: "Operador SMT",
        timestamp: "12/06/2026 17:00:00",
        notes: "Placa reerguida e fixada com concreto."
      }
    ]
  },
  {
    id: "9",
    category: "Coleta / Descarte de Lixo",
    address: "Rua Augusta, 450 - Centro, São Paulo - SP",
    position: { lat: -23.5510, lng: -46.6490 },
    description: "Descarte volumoso de móveis e entulho de construção civil na calçada impedindo a passagem.",
    urgency: "Média",
    status: "Resolvida",
    supports: 8,
    supported: false,
    isAnonymous: true,
    protocol: "URB-20260602-0941",
    date: "02/06/2026",
    comments: [],
    followers: [],
    assignedTech: "Limpeza Urbana Centro",
    bairro: "Centro",
    resolutionImageUrl: "",
    auditLog: [
      {
        id: "1",
        action: "Ocorrência criada e enviada",
        user: "Cidadão Anônimo",
        timestamp: "02/06/2026 10:00:00"
      },
      {
        id: "2",
        action: "Ocorrência aprovada e encaminhada para a Secretaria Municipal de Serviços Urbanos (SMSU)",
        user: "Moderador (Você)",
        timestamp: "03/06/2026 11:00:00",
        notes: "Direcionado ao setor de cata-bagulho."
      },
      {
        id: "3",
        action: "Ocorrência resolvida",
        user: "Operador SMSU",
        timestamp: "10/06/2026 16:30:00",
        notes: "Entulhos recolhidos pela equipe regional de zeladoria."
      }
    ]
  },
  {
    id: "10",
    category: "Alagamento / Enchentes",
    address: "Rua Tabapuã, 920 - Itaim Bibi, São Paulo - SP",
    position: { lat: -23.5840, lng: -46.6780 },
    description: "Boca de lobo entupida com folhas e lixo acumulado, causando poças gigantes em dias de chuva média.",
    urgency: "Alta",
    status: "Resolvida",
    supports: 41,
    supported: false,
    isAnonymous: false,
    protocol: "URB-20260611-3001",
    date: "11/06/2026",
    comments: [],
    followers: [],
    assignedTech: "Equipe Drenagem SIURB",
    bairro: "Itaim Bibi",
    resolutionImageUrl: "",
    auditLog: [
      {
        id: "1",
        action: "Ocorrência criada e enviada",
        user: "Cidadão Identificado",
        timestamp: "11/06/2026 15:45:00"
      },
      {
        id: "2",
        action: "Ocorrência aprovada e encaminhada para a Secretaria de Infraestrutura Urbana e Obras (SIURB)",
        user: "Moderador (Você)",
        timestamp: "12/06/2026 09:00:00",
        notes: "Limpeza de bueiro desobstrução de galeria."
      },
      {
        id: "3",
        action: "Ocorrência resolvida",
        user: "Operador SIURB",
        timestamp: "15/06/2026 12:00:00",
        notes: "Grelha limpa e galeria desobstruída com caminhão hidrovácuo."
      }
    ]
  }
];

export default function HomePage() {
  const [reports, setReports] = useState<MockReport[]>([]);

  // Load reports on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("urbanfix_reports");
      if (stored) {
        setReports(JSON.parse(stored));
      } else {
        localStorage.setItem("urbanfix_reports", JSON.stringify(SEED_REPORTS));
        setReports(SEED_REPORTS);
      }
    }
  }, []);

  // Support click handler
  const handleSupport = (id: string) => {
    const updated = reports.map(report => {
      if (report.id === id) {
        const nextSupported = !report.supported;
        const followersList = report.followers || [];
        return {
          ...report,
          supports: report.supported ? report.supports - 1 : report.supports + 1,
          supported: nextSupported,
          followers: nextSupported
            ? (followersList.includes("Visitante") ? followersList : [...followersList, "Visitante"])
            : followersList.filter(f => f !== "Visitante")
        };
      }
      return report;
    });
    setReports(updated);
    localStorage.setItem("urbanfix_reports", JSON.stringify(updated));
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "Alta": return "bg-red-50 text-red-700 border-red-200";
      case "Média": return "bg-amber-50 text-amber-700 border-amber-200";
      default: return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Resolvida": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Em andamento": return "bg-blue-50 text-blue-700 border-blue-200";
      default: return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      
      {/* Hero Welcome Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 animate-in fade-in duration-300">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-blue-50 text-blue-700 border border-blue-150 px-3 py-1 rounded-full text-xs font-semibold">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Gestão Urbana Colaborativa</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Bem-vindo ao <span className="text-blue-600">UrbanFix</span>
          </h1>
          <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
            Relate problemas de infraestrutura, saneamento e acessibilidade na sua rua. Ajude o poder público a priorizar e mapear as demandas reais da sua comunidade em tempo real.
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Link href="/report">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm flex items-center gap-2 border-none">
              <PlusCircle className="h-4 w-4" />
              <span>Registrar Ocorrência</span>
            </Button>
          </Link>
          <Link href="/signup">
            <Button className="bg-white hover:bg-slate-50 text-blue-700 border border-slate-200 font-medium shadow-sm">
              Criar Conta
            </Button>
          </Link>
        </div>
      </section>

      {/* Metric Cards Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-blue-50 rounded-lg text-blue-600 border border-blue-100">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total de Relatos</p>
            <p className="text-2xl font-bold text-slate-900">{reports.length > 4 ? 1248 + (reports.length - 4) : 1248}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600 border border-emerald-100">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Resolvidos</p>
            <p className="text-2xl font-bold text-slate-900">842</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600 border border-amber-100">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Em Andamento</p>
            <p className="text-2xl font-bold text-slate-900">306</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-purple-50 rounded-lg text-purple-600 border border-purple-100">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Cidadãos Ativos</p>
            <p className="text-2xl font-bold text-slate-900">4.890</p>
          </div>
        </div>
      </section>

      {/* Main Grid: Recent Activity & Steps */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Recent Activity (Spans 2 cols) */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Ocorrências Recentes</h2>
              <p className="text-xs text-slate-500">Últimos relatos inseridos por cidadãos próximos</p>
            </div>
            <Link href="/issues" className="text-xs text-blue-600 hover:underline font-semibold">
              Ver todas
            </Link>
          </div>

          <div className="overflow-x-auto">
            {reports.length === 0 ? (
              <p className="text-center py-6 text-slate-400 text-sm">Nenhuma ocorrência registrada no momento.</p>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-xs font-bold uppercase">
                    <th className="pb-3 font-semibold">Categoria</th>
                    <th className="pb-3 font-semibold">Endereço</th>
                    <th className="pb-3 font-semibold text-center">Urgência</th>
                    <th className="pb-3 font-semibold text-center">Status</th>
                    <th className="pb-3 font-semibold text-right">Relevância</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports.map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 font-semibold text-slate-800 flex items-center space-x-2">
                        <span className="p-1.5 bg-slate-100 rounded-md">
                          {getCategoryIcon(report.category)}
                        </span>
                        <div className="flex items-center space-x-1.5">
                          <span>{report.category}</span>
                          {report.supports >= 50 && (
                            <span className="inline-flex items-center space-x-1 bg-red-50 text-red-700 border border-red-200 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full select-none" title="Alta Relevância Comunitária">
                              🔥 Reclamação Coletiva
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 text-slate-500 max-w-[200px] truncate">
                        <span className="flex items-center space-x-1">
                          <MapPin className="h-3 w-3 text-slate-400 flex-shrink-0" />
                          <span className="truncate">{report.address}</span>
                        </span>
                        <span className="block text-[10px] text-slate-400 mt-0.5">{report.date}</span>
                      </td>
                      <td className="py-4 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${getUrgencyBadge(report.urgency)}`}>
                          {report.urgency}
                        </span>
                      </td>
                      <td className="py-4 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(report.status)}`}>
                          {report.status}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <button
                          onClick={() => handleSupport(report.id)}
                          className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition border ${
                            report.supported 
                              ? "bg-blue-600 text-white border-blue-600" 
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          <span>{report.supports}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Right Column: Steps & How it works (Spans 1 col) */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Como Funciona?</h2>
            <p className="text-xs text-slate-500">Mapeamento colaborativo em 3 passos</p>
          </div>

          <div className="space-y-6 relative pl-4 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-[1px] before:bg-slate-200">
            {/* Step 1 */}
            <div className="relative space-y-1">
              <div className="absolute -left-6 top-0.5 h-4 w-4 rounded-full border border-blue-500 bg-white flex items-center justify-center text-[10px] font-bold text-blue-600">
                1
              </div>
              <h3 className="text-sm font-bold text-slate-800">Relate a Ocorrência</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tire uma foto do problema (ex: buraco, falta de esgoto), indique a geolocalização e adicione uma descrição rápida.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative space-y-1">
              <div className="absolute -left-6 top-0.5 h-4 w-4 rounded-full border border-blue-500 bg-white flex items-center justify-center text-[10px] font-bold text-blue-600">
                2
              </div>
              <h3 className="text-sm font-bold text-slate-800">Mobilização e Apoio</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Outros moradores da mesma região podem "apoiar" a denúncia, aumentando a relevância social no mapa de demandas.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative space-y-1">
              <div className="absolute -left-6 top-0.5 h-4 w-4 rounded-full border border-blue-500 bg-white flex items-center justify-center text-[10px] font-bold text-blue-600">
                3
              </div>
              <h3 className="text-sm font-bold text-slate-800">Ação e Transparência</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Os órgãos municipais acessam o painel, analisam a relevância e atualizam o status, notificando a vizinhança.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-lg p-4 text-center">
            <Wrench className="h-6 w-6 text-slate-400 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-700">Canal Aberto da Cidadania</p>
            <p className="text-[11px] text-slate-500 mt-1">
              Promovendo cidades inteligentes baseadas no diálogo e em dados atualizados.
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}
