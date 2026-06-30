// app/reports/page.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  BarChart3, 
  RefreshCw, 
  SlidersHorizontal, 
  MapPin, 
  AlertTriangle, 
  ChevronRight, 
  Filter,
  Check,
  ShieldAlert,
  Sparkles,
  Inbox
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

interface ReportRecord {
  id: string;
  category: string;
  address: string;
  position?: { lat: number; lng: number } | null;
  description: string;
  urgency: "Baixa" | "Média" | "Alta";
  isAnonymous: boolean;
  protocol: string;
  status: "Em análise" | "Em andamento" | "Resolvida" | "Rejeitada" | "Info requerida" | "Agrupada" | "Equipe Acionada" | "Em Execução";
  supports: number;
  supported: boolean;
  date: string;
  imageUrl?: string;
  comments: Comment[];
  followers: string[];
  assignedTech?: string;
  bairro?: string;
  resolutionImageUrl?: string;
  secretariat?: string;
  auditLog: AuditLogEntry[];
}

const SECRETARIATS = [
  "Secretaria de Infraestrutura Urbana e Obras (SIURB)",
  "Secretaria Municipal de Mobilidade e Trânsito (SMT)",
  "Secretaria Municipal de Habitação (SEHAB)",
  "Secretaria do Verde e do Meio Ambiente (SVMA)",
  "Secretaria Municipal de Serviços Urbanos (SMSU)"
];

const SECRETARIAT_ABBRS: Record<string, string> = {
  "Secretaria de Infraestrutura Urbana e Obras (SIURB)": "SIURB",
  "Secretaria Municipal de Mobilidade e Trânsito (SMT)": "SMT",
  "Secretaria Municipal de Habitação (SEHAB)": "SEHAB",
  "Secretaria do Verde e do Meio Ambiente (SVMA)": "SVMA",
  "Secretaria Municipal de Serviços Urbanos (SMSU)": "SMSU"
};

const SECRETARIAT_COLORS: Record<string, string> = {
  "SIURB": "from-blue-500 to-indigo-600",
  "SMT": "from-violet-500 to-purple-600",
  "SEHAB": "from-pink-500 to-rose-600",
  "SVMA": "from-emerald-500 to-teal-600",
  "SMSU": "from-amber-500 to-orange-600"
};

// Fallback seed reports if local storage is empty
const SEED_REPORTS: ReportRecord[] = [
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
    comments: [],
    followers: [],
    bairro: "Bairro Novo",
    auditLog: [{ id: "1", action: "Ocorrência criada e enviada", user: "Cidadão Anônimo", timestamp: "19/06/2026 14:32:00" }]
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
    bairro: "Bairro Novo",
    auditLog: [{ id: "1", action: "Ocorrência criada e enviada", user: "Cidadão Identificado", timestamp: "19/06/2026 15:10:00" }]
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
    comments: [],
    followers: [],
    bairro: "Centro",
    secretariat: "Secretaria Municipal de Serviços Urbanos (SMSU)",
    auditLog: [
      { id: "1", action: "Ocorrência criada e enviada", user: "Cidadão Anônimo", timestamp: "18/06/2026 20:15:00" },
      { id: "2", action: "Ocorrência aprovada e enviada para a Secretaria Municipal de Serviços Urbanos (SMSU)", user: "Moderador (Você)", timestamp: "19/06/2026 09:30:00" }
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
    bairro: "Copacabana",
    auditLog: [{ id: "1", action: "Ocorrência criada e enviada", user: "Cidadão Anônimo", timestamp: "15/06/2026 09:12:00" }]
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
    bairro: "Pinheiros",
    secretariat: "Secretaria de Infraestrutura Urbana e Obras (SIURB)",
    auditLog: [
      { id: "1", action: "Ocorrência criada e enviada", user: "Cidadão Identificado", timestamp: "14/06/2026 08:30:00" },
      { id: "2", action: "Ocorrência aprovada e encaminhada para a Secretaria de Infraestrutura Urbana e Obras (SIURB)", user: "Moderador (Você)", timestamp: "15/06/2026 10:00:00" }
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
    secretariat: "Secretaria de Infraestrutura Urbana e Obras (SIURB)",
    auditLog: [
      { id: "1", action: "Ocorrência criada e enviada", user: "Cidadão Identificado", timestamp: "10/06/2026 09:00:00" },
      { id: "2", action: "Ocorrência aprovada e encaminhada para a Secretaria de Infraestrutura Urbana e Obras (SIURB)", user: "Moderador (Você)", timestamp: "11/06/2026 10:15:00" },
      { id: "3", action: "Ocorrência resolvida", user: "Operador SIURB", timestamp: "13/06/2026 15:30:00" }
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
    secretariat: "Secretaria Municipal de Serviços Urbanos (SMSU)",
    auditLog: [
      { id: "1", action: "Ocorrência criada e enviada", user: "Cidadão Anônimo", timestamp: "05/06/2026 19:30:00" },
      { id: "2", action: "Ocorrência aprovada e encaminhada para a Secretaria Municipal de Serviços Urbanos (SMSU)", user: "Moderador (Você)", timestamp: "06/06/2026 08:45:00" },
      { id: "3", action: "Ocorrência resolvida", user: "Operador SMSU", timestamp: "07/06/2026 18:20:00" }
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
    secretariat: "Secretaria Municipal de Mobilidade e Trânsito (SMT)",
    auditLog: [
      { id: "1", action: "Ocorrência criada e enviada", user: "Cidadão Identificado", timestamp: "08/06/2026 07:15:00" },
      { id: "2", action: "Ocorrência aprovada e encaminhada para a Secretaria Municipal de Mobilidade e Trânsito (SMT)", user: "Moderador (Você)", timestamp: "08/06/2026 14:00:00" },
      { id: "3", action: "Ocorrência resolvida", user: "Operador SMT", timestamp: "12/06/2026 17:00:00" }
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
    secretariat: "Secretaria Municipal de Serviços Urbanos (SMSU)",
    auditLog: [
      { id: "1", action: "Ocorrência criada e enviada", user: "Cidadão Anônimo", timestamp: "02/06/2026 10:00:00" },
      { id: "2", action: "Ocorrência aprovada e encaminhada para a Secretaria Municipal de Serviços Urbanos (SMSU)", user: "Moderador (Você)", timestamp: "03/06/2026 11:00:00" },
      { id: "3", action: "Ocorrência resolvida", user: "Operador SMSU", timestamp: "10/06/2026 16:30:00" }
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
    secretariat: "Secretaria de Infraestrutura Urbana e Obras (SIURB)",
    auditLog: [
      { id: "1", action: "Ocorrência criada e enviada", user: "Cidadão Identificado", timestamp: "11/06/2026 15:45:00" },
      { id: "2", action: "Ocorrência aprovada e encaminhada para a Secretaria de Infraestrutura Urbana e Obras (SIURB)", user: "Moderador (Você)", timestamp: "12/06/2026 09:00:00" },
      { id: "3", action: "Ocorrência resolvida", user: "Operador SIURB", timestamp: "15/06/2026 12:00:00" }
    ]
  }
];

// Helper to parse date format "DD/MM/YYYY HH:MM:SS"
const parseTimestamp = (str: string): Date | null => {
  if (!str) return null;
  const parts = str.match(/(\d+)\/(\d+)\/(\d+)\s+(\d+):(\d+):?(\d+)?/);
  if (parts) {
    const day = parseInt(parts[1], 10);
    const month = parseInt(parts[2], 10) - 1; // 0-indexed
    const year = parseInt(parts[3], 10);
    const hour = parseInt(parts[4], 10);
    const minute = parseInt(parts[5], 10);
    const second = parts[6] ? parseInt(parts[6], 10) : 0;
    return new Date(year, month, day, hour, minute, second);
  }
  const parsed = Date.parse(str);
  return isNaN(parsed) ? null : new Date(parsed);
};

// Map categories to secretariats dynamically as a fallback
const getSecretariatForReport = (r: ReportRecord): string => {
  if (r.secretariat) return r.secretariat;
  
  // Search in audit logs
  const approveLog = r.auditLog?.find(log => 
    log.action.includes("encaminhada para") || 
    log.action.includes("enviada para") || 
    log.action.includes("direcionada")
  );
  if (approveLog) {
    for (const sec of SECRETARIATS) {
      if (approveLog.action.includes(sec) || approveLog.action.includes(SECRETARIAT_ABBRS[sec])) {
        return sec;
      }
    }
  }
  
  // Map by category
  switch (r.category) {
    case "Buraco na Via / Asfalto":
    case "Alagamento / Enchentes":
      return "Secretaria de Infraestrutura Urbana e Obras (SIURB)";
    case "Mobilidade Urbana":
    case "Ausência de rampas / Acessibilidade":
      return "Secretaria Municipal de Mobilidade e Trânsito (SMT)";
    case "Saneamento Básico":
      return "Secretaria de Infraestrutura Urbana e Obras (SIURB)";
    case "Iluminação Pública":
    case "Coleta / Descarte de Lixo":
    case "Outros":
    default:
      return "Secretaria Municipal de Serviços Urbanos (SMSU)";
  }
};

// Calculate SLA in days
const calculateSLAForReport = (r: ReportRecord): number => {
  const createdLog = r.auditLog?.find(log => log.action.includes("criada") || log.action.includes("enviada"));
  const resolvedLog = r.auditLog?.find(log => log.action.includes("resolvida") || log.action.includes("concluída"));
  
  if (createdLog && resolvedLog) {
    const d1 = parseTimestamp(createdLog.timestamp);
    const d2 = parseTimestamp(resolvedLog.timestamp);
    if (d1 && d2) {
      const diffMs = d2.getTime() - d1.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      return Math.max(0.1, Number(diffDays.toFixed(2)));
    }
  }
  return 3.0; // Default logical fallback
};

export default function ReportsDashboard() {
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [activeSecretariatFilter, setActiveSecretariatFilter] = useState<string | null>(null);
  const [chartMetric, setChartMetric] = useState<"pending" | "sla">("pending");
  
  // Refresh & loading states
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  // Toast Notification State
  const [notifications, setNotifications] = useState<Array<{ id: string; message: string; type: "success" | "info" | "warning" }>>([]);

  const addNotification = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = String(Date.now() + Math.random());
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  const loadData = useCallback(() => {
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

  useEffect(() => {
    loadData();
    // Simulate auto-refresh check every 1 minute
    const timer = setInterval(() => {
      loadData();
      setLastUpdated(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, [loadData]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      loadData();
      setLastUpdated(new Date());
      setIsRefreshing(false);
      addNotification("Painel analítico sincronizado com sucesso!", "success");
    }, 2000); // Reduced delay for snappier experience
  };

  // --- METRICS COMPUTATIONS ---
  
  // Filtered dataset based on selected Secretariat
  const filteredReports = activeSecretariatFilter 
    ? reports.filter(r => getSecretariatForReport(r) === activeSecretariatFilter)
    : reports;

  const totalReportsCount = filteredReports.length;
  const resolvedCount = filteredReports.filter(r => r.status === "Resolvida").length;
  const activeCount = filteredReports.filter(r => r.status !== "Resolvida" && r.status !== "Rejeitada").length;
  
  // Resolvabilidade Rate (%)
  const resolutionRate = totalReportsCount > 0 
    ? Math.round((resolvedCount / totalReportsCount) * 100) 
    : 0;

  // Average SLA (Days)
  const resolvedWithSLA = filteredReports.filter(r => r.status === "Resolvida");
  const averageSLA = resolvedWithSLA.length > 0
    ? Number((resolvedWithSLA.reduce((acc, curr) => acc + calculateSLAForReport(curr), 0) / resolvedWithSLA.length).toFixed(1))
    : 0;

  // --- CHART DATA GENERATION ---
  
  // Map reports count and SLA average per secretariat
  const secretariatMetrics = SECRETARIATS.map((sec) => {
    const secReports = reports.filter(r => getSecretariatForReport(r) === sec);
    const pendingSec = secReports.filter(r => r.status !== "Resolvida" && r.status !== "Rejeitada").length;
    const resolvedSec = secReports.filter(r => r.status === "Resolvida");
    const avgSlaSec = resolvedSec.length > 0
      ? Number((resolvedSec.reduce((acc, curr) => acc + calculateSLAForReport(curr), 0) / resolvedSec.length).toFixed(1))
      : 0;
    
    return {
      fullName: sec,
      abbr: SECRETARIAT_ABBRS[sec] || "OUTRO",
      pending: pendingSec,
      sla: avgSlaSec,
      total: secReports.length
    };
  });

  // --- NEIGHBORHOODS RANKING ---
  
  // Top 5 Neighborhoods (bairros) with highest incidence
  const neighborhoodIncidences = (() => {
    const map: Record<string, { total: number; pending: number; resolved: number; categories: Record<string, number> }> = {};
    
    // We only rank within the filtered subset (or global to serve as general thermometre)
    // The requirement says "ranking de localidades (Top Bairros): listar automaticamente os 5 bairros com maior incidência"
    // Let's compute based on current filtered dataset to make it interactive as well!
    filteredReports.forEach(r => {
      const bairro = r.bairro || "Centro";
      if (!map[bairro]) {
        map[bairro] = { total: 0, pending: 0, resolved: 0, categories: {} };
      }
      map[bairro].total += 1;
      if (r.status === "Resolvida") {
        map[bairro].resolved += 1;
      } else if (r.status !== "Rejeitada") {
        map[bairro].pending += 1;
      }
      
      map[bairro].categories[r.category] = (map[bairro].categories[r.category] || 0) + 1;
    });

    return Object.entries(map)
      .map(([name, data]) => {
        // Find primary category
        const primaryCategory = Object.entries(data.categories)
          .sort((a, b) => b[1] - a[1])[0]?.[0] || "Outros";
        const resRate = data.total > 0 ? Math.round((data.resolved / data.total) * 100) : 0;
        
        return {
          name,
          total: data.total,
          pending: data.pending,
          resolved: data.resolved,
          resolutionRate: resRate,
          primaryCategory
        };
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  })();

  // --- EARLY WARNING SYSTEM ALERTS ---
  
  const generateAlerts = () => {
    const alerts: Array<{
      id: string;
      level: "critical" | "warning" | "info";
      title: string;
      description: string;
      recommendation: string;
    }> = [];

    // Check 1: Secretariat pending volume overload
    SECRETARIATS.forEach(sec => {
      const pending = reports.filter(r => getSecretariatForReport(r) === sec && r.status !== "Resolvida" && r.status !== "Rejeitada").length;
      if (pending >= 3) {
        alerts.push({
          id: `overload-${sec}`,
          level: "critical",
          title: `Gargalo: Sobrecarga em ${SECRETARIAT_ABBRS[sec]}`,
          description: `A secretaria acumulou ${pending} ocorrências pendentes de resolução no período.`,
          recommendation: "Recomendado: Mobilizar equipe de apoio e remanejar recursos operacionais imediatos."
        });
      }
    });

    // Check 2: SLA Breach Warning
    SECRETARIATS.forEach(sec => {
      const secResolved = reports.filter(r => getSecretariatForReport(r) === sec && r.status === "Resolvida");
      if (secResolved.length > 0) {
        const avgSla = secResolved.reduce((acc, curr) => acc + calculateSLAForReport(curr), 0) / secResolved.length;
        if (avgSla > 4.5) {
          alerts.push({
            id: `sla-breach-${sec}`,
            level: "warning",
            title: `SLA Crítico: Tempo de Resposta Elevado`,
            description: `O tempo de resposta do órgão ${SECRETARIAT_ABBRS[sec]} está em média de ${avgSla.toFixed(1)} dias.`,
            recommendation: "Recomendado: Revisar fluxos internos de aprovação e vistoria técnica nas ordens de serviço."
          });
        }
      }
    });

    // Check 3: Anomalous Spikes in a Neighborhood (Bairro)
    const neighborhoodCategoryCounts: Record<string, Record<string, number>> = {};
    reports.forEach(r => {
      if (r.status !== "Resolvida" && r.status !== "Rejeitada") {
        const bairro = r.bairro || "Centro";
        if (!neighborhoodCategoryCounts[bairro]) {
          neighborhoodCategoryCounts[bairro] = {};
        }
        neighborhoodCategoryCounts[bairro][r.category] = (neighborhoodCategoryCounts[bairro][r.category] || 0) + 1;
      }
    });

    Object.entries(neighborhoodCategoryCounts).forEach(([bairro, cats]) => {
      Object.entries(cats).forEach(([category, count]) => {
        if (count >= 2) {
          alerts.push({
            id: `spike-${bairro}-${category}`,
            level: "warning",
            title: `Pico de Incidência em ${bairro}`,
            description: `Detectada concentração atípica de ${count} relatos pendentes de "${category}".`,
            recommendation: "Recomendado: Priorizar vistoria de zeladoria na região para conter potenciais crises estruturais."
          });
        }
      });
    });

    // Check 4: High-support unresolved collective reports
    const collectiveIssues = reports.filter(r => (r.status === "Em análise" || r.status === "Em andamento") && r.supports >= 15);
    collectiveIssues.forEach(issue => {
      alerts.push({
        id: `collective-${issue.id}`,
        level: "info",
        title: `Apoio Coletivo: Protocolo ${issue.protocol}`,
        description: `Ocorrência de "${issue.category}" no bairro ${issue.bairro || "Centro"} recebeu ${issue.supports} apoios da vizinhança.`,
        recommendation: "Recomendado: Direcionar atendimento emergencial devido à alta sensibilidade e cobrança comunitária."
      });
    });

    return alerts;
  };

  const activeAlerts = generateAlerts();

  // --- SVG CHART PARAMETERS ---
  const chartHeight = 220;
  const chartWidth = 500;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;
  
  const graphWidth = chartWidth - paddingLeft - paddingRight;
  const graphHeight = chartHeight - paddingTop - paddingBottom;

  // Find max value for scaling the SVG chart
  const maxVal = Math.max(
    ...secretariatMetrics.map(m => chartMetric === "pending" ? m.pending : m.sla),
    5 // Safeguard for empty charts
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12 text-slate-800 animate-in fade-in duration-300">
      
      {/* Toast Notification HUD */}
      <div className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none w-80">
        {notifications.map(n => (
          <div 
            key={n.id} 
            className={`pointer-events-auto p-4 rounded-xl shadow-lg border text-xs flex items-center space-x-3 text-white animate-in slide-in-from-right-5 duration-300 ${
              n.type === "success" 
                ? "bg-emerald-600 border-emerald-500" 
                : n.type === "warning" 
                ? "bg-amber-600 border-amber-500" 
                : "bg-blue-600 border-blue-500"
            }`}
          >
            {n.type === "success" ? (
              <Check className="h-4.5 w-4.5 text-white flex-shrink-0" />
            ) : n.type === "warning" ? (
              <AlertTriangle className="h-4.5 w-4.5 text-white flex-shrink-0" />
            ) : (
              <Sparkles className="h-4.5 w-4.5 text-white flex-shrink-0 animate-pulse" />
            )}
            <span>{n.message}</span>
          </div>
        ))}
      </div>

      {/* Header and Control row */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-150 px-3 py-1 rounded-full text-xs font-semibold text-blue-700">
            <Sparkles className="h-3.5 w-3.5 text-blue-600 animate-pulse" />
            <span>Painel do Gestor Público</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Painel Analítico de Zeladoria Urbana
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
            Acompanhe indicadores de SLA de atendimento, taxa de resolutividade das secretarias municipais e ranking de bairros críticos.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Última Sincronização</p>
            <p className="text-xs font-semibold text-slate-600">
              {lastUpdated.toLocaleTimeString("pt-BR")} (Autosync 1m)
            </p>
          </div>
          <Button 
            onClick={handleManualRefresh} 
            disabled={isRefreshing}
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2 flex items-center justify-center gap-2 rounded-xl h-10 border-none flex-1 md:flex-none shadow"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>{isRefreshing ? "Processando..." : "Atualizar"}</span>
          </Button>
        </div>
      </section>

      {/* Sincronizing Full-Screen Overlay HUD */}
      {isRefreshing && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-[100] flex flex-col items-center justify-center animate-in fade-in duration-300">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl p-8 max-w-sm text-center space-y-4">
            <div className="relative w-16 h-16 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
              <div className="absolute inset-0 rounded-full border-4 border-t-blue-600 animate-spin" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Sincronizando Banco de Dados...</h3>
              <p className="text-xs text-slate-400 leading-normal">
                Carregando registros de ocorrências, recalculando SLAs por órgão e atualizando mapas de incidência geográfica.
              </p>
            </div>
            <div className="text-[10px] bg-slate-50 border border-slate-150 rounded py-1 px-3 inline-block font-mono text-slate-500">
              Passo 1/2: Executando triage
            </div>
          </div>
        </div>
      )}

      {/* Active filters and metric selectors */}
      <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-100 border border-slate-200/60 p-4 rounded-2xl">
        <div className="flex items-center space-x-2.5">
          <SlidersHorizontal className="h-4 w-4 text-slate-500" />
          <span className="text-xs font-semibold text-slate-500">Filtro de Secretaria:</span>
          {activeSecretariatFilter ? (
            <div className="inline-flex items-center space-x-1.5 bg-blue-100 text-blue-800 border border-blue-200 py-1 px-3 rounded-full text-xs font-bold shadow-sm">
              <span>{SECRETARIAT_ABBRS[activeSecretariatFilter]}</span>
              <button 
                onClick={() => setActiveSecretariatFilter(null)}
                className="hover:bg-blue-200 rounded-full p-0.5 focus:outline-none font-bold text-[10px] text-blue-700"
                title="Limpar Filtro"
              >
                ✕
              </button>
            </div>
          ) : (
            <span className="text-xs text-slate-400 italic font-medium">Nenhum filtro ativo (Visualizando Geral)</span>
          )}
        </div>
        
        {/* Toggle metric for comparative chart */}
        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm w-full sm:w-auto">
          <button
            onClick={() => setChartMetric("pending")}
            className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              chartMetric === "pending"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <span>Demandas Pendentes</span>
          </button>
          <button
            onClick={() => setChartMetric("sla")}
            className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              chartMetric === "sla"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <span>SLA Médio (Dias)</span>
          </button>
        </div>
      </section>

      {/* KPI Metrics Cards Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: SLA Médio */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center space-x-4 relative overflow-hidden group hover:border-blue-400 hover:shadow transition-all duration-300">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600 border border-amber-100">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">SLA Médio (Resolução)</p>
            <p className="text-2xl font-extrabold text-slate-950 mt-0.5">{averageSLA} <span className="text-xs font-semibold text-slate-400">dias</span></p>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">Prazo médio de atendimento</p>
          </div>
        </div>

        {/* Card 2: Resolvabilidade */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center space-x-4 relative overflow-hidden group hover:border-blue-400 hover:shadow transition-all duration-300">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500" />
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Taxa de Resolutividade</p>
            <p className="text-2xl font-extrabold text-slate-950 mt-0.5">{resolutionRate}%</p>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">{resolvedCount} de {totalReportsCount} ocorrências</p>
          </div>
        </div>

        {/* Card 3: Volume Ativo */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center space-x-4 relative overflow-hidden group hover:border-blue-400 hover:shadow transition-all duration-300">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500" />
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 border border-indigo-100">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Volume de Pendências</p>
            <p className="text-2xl font-extrabold text-slate-950 mt-0.5">{activeCount}</p>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">Ordens de serviço em aberto</p>
          </div>
        </div>

        {/* Card 4: Total Recebidos */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center space-x-4 relative overflow-hidden group hover:border-blue-400 hover:shadow transition-all duration-300">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-500" />
          <div className="p-3 bg-slate-50 rounded-xl text-slate-600 border border-slate-250">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Total de Demandas</p>
            <p className="text-2xl font-extrabold text-slate-950 mt-0.5">{totalReportsCount}</p>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">Protocolos criados no período</p>
          </div>
        </div>
      </section>

      {/* Main Grid: Comparative Chart & Localities Ranking */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Chart Column (Spans 7 cols on large) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:col-span-7 flex flex-col justify-between text-left space-y-4">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-start">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                <BarChart3 className="h-4.5 w-4.5 text-blue-600" />
                Desempenho Comparativo de Órgãos
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {chartMetric === "pending" 
                  ? "Quantidade de ocorrências não concluídas encaminhadas a cada órgão municipal."
                  : "Média de dias desde a criação até a conclusão por parte de cada órgão técnico."}
              </p>
            </div>
            
            {activeSecretariatFilter && (
              <Button 
                onClick={() => setActiveSecretariatFilter(null)}
                className="bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-1 h-auto"
              >
                Limpar Filtro
              </Button>
            )}
          </div>

          {/* Interactive SVG Chart Rendering */}
          <div className="relative py-4 flex justify-center bg-slate-50/50 border border-slate-100 rounded-xl overflow-hidden min-h-[250px] items-center">
            {reports.length === 0 ? (
              <div className="text-center text-slate-400 text-xs py-10">
                <Inbox className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                <span>Nenhuma ocorrência registrada para gerar estatísticas.</span>
              </div>
            ) : (
              <svg 
                viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
                className="w-full max-w-[500px] select-none h-auto"
              >
                {/* Horizontal grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                  const y = paddingTop + graphHeight * (1 - ratio);
                  const gridVal = (maxVal * ratio).toFixed(idx === 0 || ratio === 1 ? 0 : 1);
                  return (
                    <g key={ratio} className="opacity-40">
                      <line 
                        x1={paddingLeft} 
                        y1={y} 
                        x2={chartWidth - paddingRight} 
                        y2={y} 
                        stroke="#cbd5e1" 
                        strokeWidth="0.75" 
                        strokeDasharray="4 4"
                      />
                      <text 
                        x={paddingLeft - 8} 
                        y={y + 4} 
                        textAnchor="end" 
                        fontSize="9" 
                        className="fill-slate-400 font-bold"
                      >
                        {gridVal}
                      </text>
                    </g>
                  );
                })}

                {/* Bars rendering loop */}
                {secretariatMetrics.map((met, index) => {
                  const numAbbrs = secretariatMetrics.length;
                  const barWidth = 32;
                  const gap = (graphWidth - barWidth * numAbbrs) / (numAbbrs + 1);
                  const x = paddingLeft + gap + index * (barWidth + gap);
                  
                  const val = chartMetric === "pending" ? met.pending : met.sla;
                  // Compute bar height proportional to maxVal
                  const barHeight = maxVal > 0 ? (val / maxVal) * graphHeight : 0;
                  const y = paddingTop + graphHeight - barHeight;

                  const isFiltered = activeSecretariatFilter === met.fullName;
                  const hasActiveFilter = activeSecretariatFilter !== null;
                  
                  // Dim non-selected bars if filter is active
                  const isDimmed = hasActiveFilter && !isFiltered;

                  // Gradient color mapping
                  const colorGradientId = `grad-${met.abbr}`;

                  return (
                    <g 
                      key={met.abbr} 
                      className="cursor-pointer"
                      onClick={() => {
                        setActiveSecretariatFilter(isFiltered ? null : met.fullName);
                        addNotification(`Filtrado por: ${met.fullName}`, "info");
                      }}
                      onMouseEnter={() => setHoveredBarIndex(index)}
                      onMouseLeave={() => setHoveredBarIndex(null)}
                    >
                      {/* Gradient Definitions */}
                      <defs>
                        <linearGradient id={colorGradientId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={isDimmed ? "#94a3b8" : (colorGradientId.includes("SIURB") ? "#3b82f6" : colorGradientId.includes("SMT") ? "#8b5cf6" : colorGradientId.includes("SEHAB") ? "#f43f5e" : colorGradientId.includes("SVMA") ? "#10b981" : "#f59e0b")} />
                          <stop offset="100%" stopColor={isDimmed ? "#cbd5e1" : (colorGradientId.includes("SIURB") ? "#1d4ed8" : colorGradientId.includes("SMT") ? "#6d28d9" : colorGradientId.includes("SEHAB") ? "#be123c" : colorGradientId.includes("SVMA") ? "#047857" : "#b45309")} />
                        </linearGradient>
                      </defs>

                      {/* Render Bar */}
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={barHeight}
                        rx="4"
                        fill={`url(#${colorGradientId})`}
                        className="transition-all duration-300"
                        opacity={isDimmed ? 0.45 : 1}
                        stroke={isFiltered ? "#000" : "none"}
                        strokeWidth="1.5"
                      />

                      {/* Value on top of bar on hover */}
                      {(hoveredBarIndex === index || isFiltered) && (
                        <text
                          x={x + barWidth / 2}
                          y={y - 5}
                          textAnchor="middle"
                          fontSize="9"
                          className="fill-slate-700 font-extrabold"
                        >
                          {val}
                        </text>
                      )}

                      {/* X-axis Labels */}
                      <text
                        x={x + barWidth / 2}
                        y={chartHeight - paddingBottom + 16}
                        textAnchor="middle"
                        fontSize="9.5"
                        className={`font-bold transition-all ${
                          isFiltered ? "fill-slate-900 font-extrabold underline" : "fill-slate-400 hover:fill-slate-800"
                        }`}
                      >
                        {met.abbr}
                      </text>
                    </g>
                  );
                })}

                {/* X-axis baseline line */}
                <line 
                  x1={paddingLeft} 
                  y1={chartHeight - paddingBottom} 
                  x2={chartWidth - paddingRight} 
                  y2={chartHeight - paddingBottom} 
                  stroke="#94a3b8" 
                  strokeWidth="1.5"
                />
              </svg>
            )}

            {/* Interactive SVG Tooltip Overlay */}
            {hoveredBarIndex !== null && reports.length > 0 && (
              <div 
                className="absolute top-2 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 text-white rounded-lg p-2.5 shadow-xl text-left text-[10px] space-y-1 w-56 select-none animate-in fade-in duration-100"
                style={{ pointerEvents: "none" }}
              >
                <p className="font-extrabold text-blue-400 uppercase tracking-wide border-b border-slate-800 pb-1">
                  {secretariatMetrics[hoveredBarIndex].fullName}
                </p>
                <div className="flex justify-between pt-0.5">
                  <span className="text-slate-400">Demandas Pendentes:</span>
                  <span className="font-bold text-white">{secretariatMetrics[hoveredBarIndex].pending}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Tempo Médio SLA:</span>
                  <span className="font-bold text-amber-400">{secretariatMetrics[hoveredBarIndex].sla} dias</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Encaminhadas:</span>
                  <span className="font-bold text-slate-350">{secretariatMetrics[hoveredBarIndex].total}</span>
                </div>
                <p className="text-[8px] text-slate-500 italic mt-1 font-semibold leading-none">Clique para filtrar todo o painel.</p>
              </div>
            )}
          </div>
        </div>

        {/* Localities Ranking Column (Spans 5 cols on large) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:col-span-5 flex flex-col justify-between text-left space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <MapPin className="h-4.5 w-4.5 text-blue-600" />
              Ranking de Bairros (Incidência)
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Bairros com maior número absoluto de reclamações registradas no sistema.
            </p>
          </div>

          <div className="space-y-3.5 flex-1 py-1">
            {neighborhoodIncidences.length === 0 ? (
              <p className="text-center py-12 text-slate-400 text-xs italic">Nenhum bairro com dados no momento.</p>
            ) : (
              neighborhoodIncidences.map((bairro, idx) => {
                const rankColors = [
                  "bg-red-500 text-white shadow-red-200", 
                  "bg-orange-500 text-white shadow-orange-200", 
                  "bg-amber-500 text-white shadow-amber-200", 
                  "bg-slate-400 text-white", 
                  "bg-slate-300 text-slate-700"
                ];
                
                return (
                  <div key={bairro.name} className="flex justify-between items-center bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-xl p-3 shadow-sm transition hover:shadow-md">
                    <div className="flex items-center space-x-3">
                      <div className={`h-6 w-6 rounded-lg ${rankColors[idx] || "bg-slate-200"} flex items-center justify-center text-xs font-black shadow-sm`}>
                        {idx + 1}
                      </div>
                      <div>
                        <p className="font-bold text-xs text-slate-800">{bairro.name}</p>
                        <span className="inline-block text-[9px] text-blue-600 bg-blue-50 border border-blue-100 rounded px-1.5 py-0.5 font-semibold mt-0.5">
                          Foco: {bairro.primaryCategory}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-right space-y-1">
                      <p className="text-xs font-extrabold text-slate-900">
                        {bairro.total} <span className="text-[10px] text-slate-400 font-semibold">ocorrências</span>
                      </p>
                      
                      {/* Resolvabilidade bar */}
                      <div className="w-24 text-right">
                        <div className="flex justify-between items-center text-[8.5px] font-bold text-slate-400">
                          <span>Resolvido:</span>
                          <span className="text-emerald-600">{bairro.resolutionRate}%</span>
                        </div>
                        <div className="w-full h-1 bg-slate-200 rounded-full mt-0.5 overflow-hidden flex">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${bairro.resolutionRate}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Early Warning System Layer (Layer 6 Acceptance Criteria) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm text-left space-y-5">
        <div className="border-b border-slate-100 pb-3 flex justify-between items-center flex-wrap gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldAlert className="h-5 w-5 text-red-500" />
              Early Warning System (Alertas Prévios)
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Camada de inteligência de zeladoria municipal que monitora picos anômalos e desvios de prazos de atendimento.
            </p>
          </div>
          <div className="bg-red-50 text-red-700 text-[10px] font-bold px-3 py-1 rounded-full border border-red-200 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-ping" />
            <span>{activeAlerts.length} anomalias ativas</span>
          </div>
        </div>

        {activeAlerts.length === 0 ? (
          <div className="border border-dashed border-slate-200 rounded-xl p-8 text-center text-slate-400 max-w-lg mx-auto space-y-2">
            <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
            <p className="text-xs font-bold text-slate-800">Conformidade Operacional Garantida</p>
            <p className="text-[10px] text-slate-400 leading-normal">
              Nenhum desvio de SLA, acúmulo excessivo de pendências ou picos locais de reclamações foram detectados nos registros ativos.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeAlerts.map((alert) => {
              const borderStyles = {
                critical: "border-red-200 bg-red-50/30 text-red-950",
                warning: "border-amber-200 bg-amber-50/30 text-amber-950",
                info: "border-blue-200 bg-blue-50/30 text-blue-950"
              };

              const badgeStyles = {
                critical: "bg-red-100 text-red-800 border-red-200",
                warning: "bg-amber-100 text-amber-800 border-amber-200",
                info: "bg-blue-100 text-blue-800 border-blue-200"
              };

              const levelText = {
                critical: "Crítico",
                warning: "Atenção",
                info: "Aviso"
              };

              return (
                <div 
                  key={alert.id} 
                  className={`border rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-sm hover:shadow transition ${borderStyles[alert.level]}`}
                >
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className={`inline-block px-2 py-0.5 rounded text-[8px] font-black border uppercase tracking-wider ${badgeStyles[alert.level]}`}>
                        {levelText[alert.level]}
                      </span>
                      <AlertTriangle className={`h-4.5 w-4.5 ${
                        alert.level === "critical" ? "text-red-500 animate-bounce" : alert.level === "warning" ? "text-amber-500" : "text-blue-500"
                      }`} />
                    </div>
                    <h3 className="font-extrabold text-xs text-slate-900 pt-1">{alert.title}</h3>
                    <p className="text-[10px] text-slate-500 leading-normal">{alert.description}</p>
                  </div>
                  
                  <div className="bg-white/80 border border-slate-100 p-2.5 rounded-lg text-[9px] text-slate-600 leading-normal italic font-semibold">
                    💡 {alert.recommendation}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Triage Redirect Section Footer */}
      <section className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
        <div className="space-y-1">
          <h3 className="text-sm font-extrabold text-white tracking-wide">Fila de Triagem e Vistorias</h3>
          <p className="text-[10px] text-slate-400 leading-normal">
            Acesse o mapa operacional e a lista de auditorias para interagir com relatos de cidadãos e alterar status de demandas em tempo real.
          </p>
        </div>
        <Link href="/issues">
          <Button className="bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs px-5 h-9 rounded-lg border-none shadow flex items-center gap-1.5">
            <span>Acessar Triador</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </Link>
      </section>
    </div>
  );
}
