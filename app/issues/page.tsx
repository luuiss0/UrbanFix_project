// app/issues/page.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  ThumbsUp, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  ShieldAlert, 
  Check, 
  X,
  MessageSquare,
  HelpCircle,
  FileImage,
  Info,
  Calendar,
  Layers,
  ChevronRight,
  Filter,
  FileText,
  Settings,
  XCircle,
  Users,
  Droplet,
  Flame,
  Wrench,
  Trash2,
  Car,
  Waves,
  Accessibility
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addPoints, removePoints, getUserProfile } from "@/lib/points";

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
  user?: string;
  validated?: boolean;
  
  // Metadata check properties
  originalSizeText?: string;
  compressedSizeText?: string;
  reductionText?: string;
  metadata?: {
    captureDate: string;
    fileType: string;
    resolution: string;
    device: string;
  };
  auditLog: AuditLogEntry[];
}

interface LocalNotification {
  id: string;
  message: string;
  type: "success" | "info" | "warning";
}

const CATEGORIES = [
  "Saneamento Básico",
  "Ausência de rampas / Acessibilidade",
  "Iluminação Pública",
  "Buraco na Via / Asfalto",
  "Coleta / Descarte de Lixo",
  "Mobilidade Urbana",
  "Alagamento / Enchentes",
  "Outros"
];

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

const getCategoryColor = (category: string) => {
  switch (category) {
    case "Saneamento Básico":
      return "#3b82f6"; // Blue
    case "Ausência de rampas / Acessibilidade":
      return "#a855f7"; // Purple
    case "Iluminação Pública":
      return "#f59e0b"; // Amber
    case "Buraco na Via / Asfalto":
      return "#64748b"; // Slate
    case "Coleta / Descarte de Lixo":
      return "#10b981"; // Emerald
    case "Mobilidade Urbana":
      return "#6366f1"; // Indigo
    case "Alagamento / Enchentes":
      return "#06b6d4"; // Cyan
    default:
      return "#94a3b8"; // Slate-400
  }
};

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

function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function IssuesPage() {
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  
  // Custom State for New Requirements
  const [activeTab, setActiveTab] = useState<"map" | "list">("map");
  const [currentUserRole, setCurrentUserRole] = useState<"citizen" | "authority">("citizen");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"recent" | "supports">("recent");
  const [newCommentText, setNewCommentText] = useState("");
  const [notifications, setNotifications] = useState<LocalNotification[]>([]);
  
  // Filtering states
  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modal / Interaction states
  const [isZoomed, setIsZoomed] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionNotes, setRejectionNotes] = useState("");
  const [infoRequestText, setInfoRequestText] = useState("");
  
  // Approval states
  const [selectedSecretariat, setSelectedSecretariat] = useState("Secretaria de Infraestrutura Urbana e Obras (SIURB)");
  const [approvalNotes, setApprovalNotes] = useState("");
  
  // Duplicity grouping state
  const [targetParentId, setTargetParentId] = useState("");
  
  // Resolution states
  const [resolutionNotesText, setResolutionNotesText] = useState("");
  const [resolutionTech, setResolutionTech] = useState("");
  
  const [activeAction, setActiveAction] = useState<"approve" | "reject" | "info" | "group" | "resolve" | null>(null);

  // Helper to add local toast notifications
  const addNotification = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = String(Date.now() + Math.random());
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  // Load reports and filters on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("urbanfix_reports");
      let loadedReports: ReportRecord[] = [];
      if (stored) {
        loadedReports = JSON.parse(stored);
        
        // Enrich existing records if they don't have user property
        let modified = false;
        loadedReports = loadedReports.map(r => {
          if (!r.user) {
            modified = true;
            // Determine owner based on ID or anonymity
            if (r.id === "2" || r.id === "5") {
              return { ...r, user: "Luís Silva", validated: r.status !== "Em análise" && r.status !== "Rejeitada" && r.status !== "Agrupada" && r.status !== "Info requerida" };
            } else if (r.id === "3") {
              return { ...r, user: "Mariana Costa" };
            } else if (r.id === "6") {
              return { ...r, user: "Cidadão Identificado" };
            } else if (r.id === "8") {
              return { ...r, user: "Mariana Costa" };
            } else if (r.id === "10") {
              return { ...r, user: "Ana Oliveira" };
            }
            return { ...r, user: r.isAnonymous ? "Cidadão Anônimo" : "Cidadão Identificado" };
          }
          return r;
        });
        if (modified) {
          localStorage.setItem("urbanfix_reports", JSON.stringify(loadedReports));
        }
        setReports(loadedReports);
      } else {
        // Enriched seed reports
        const enriched = SEED_REPORTS.map(r => {
          if (r.id === "2" || r.id === "5") {
            return { ...r, user: "Luís Silva", validated: r.status !== "Em análise" && r.status !== "Rejeitada" && r.status !== "Agrupada" && r.status !== "Info requerida" };
          } else if (r.id === "3") {
            return { ...r, user: "Mariana Costa" };
          } else if (r.id === "6") {
            return { ...r, user: "Cidadão Identificado" };
          } else if (r.id === "8") {
            return { ...r, user: "Mariana Costa" };
          } else if (r.id === "10") {
            return { ...r, user: "Ana Oliveira" };
          }
          return { ...r, user: r.isAnonymous ? "Cidadão Anônimo" : "Cidadão Identificado" };
        });
        localStorage.setItem("urbanfix_reports", JSON.stringify(enriched));
        setReports(enriched);
        loadedReports = enriched;
      }
      
      if (loadedReports.length > 0) {
        setSelectedReportId(loadedReports[0].id);
      }

      // Load query parameters for filters
      const params = new URLSearchParams(window.location.search);
      const catsParam = params.get("categorias");
      if (catsParam) {
        const decodedCats = catsParam.split(",").map(c => decodeURIComponent(c));
        setSelectedCategories(decodedCats);
      }
    }
  }, []);

  // Update URL state whenever selected categories change
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (selectedCategories.length > 0) {
        params.set("categorias", selectedCategories.join(","));
      } else {
        params.delete("categorias");
      }
      const newSearch = params.toString();
      const newUrl = `${window.location.pathname}${newSearch ? "?" + newSearch : ""}`;
      window.history.replaceState(null, "", newUrl);
    }
  }, [selectedCategories]);

  // Save reports utility
  const saveReports = (updatedReports: ReportRecord[]) => {
    setReports(updatedReports);
    localStorage.setItem("urbanfix_reports", JSON.stringify(updatedReports));
  };

  const selectedReport = reports.find(r => r.id === selectedReportId) || null;

  // Support click handler
  const handleSupport = (id: string) => {
    let message = "";
    let pointsMsg = "";
    const updated = reports.map(report => {
      if (report.id === id) {
        const nextSupported = !report.supported;
        const followersList = report.followers || [];
        
        if (nextSupported) {
          message = "Obrigado pelo seu apoio! Você agora está seguindo esta ocorrência para receber atualizações.";
          // Award points if the owner is Luís Silva
          if (report.user === "Luís Silva" || report.user === "Cidadão Identificado" || report.user?.includes("Luís")) {
            const res = addPoints("Apoio Recebido", 10, `Protocolo ${report.protocol}`);
            pointsMsg = res.msg;
          }
        } else {
          message = "Apoio removido. Você não está mais seguindo esta ocorrência.";
          // Remove points if the owner is Luís Silva
          if (report.user === "Luís Silva" || report.user === "Cidadão Identificado" || report.user?.includes("Luís")) {
            const res = removePoints("Apoio Removido", 10, `Apoio desfeito no protocolo ${report.protocol}`);
            pointsMsg = res.msg;
          }
        }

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

    saveReports(updated);
    if (message) {
      addNotification(message, "success");
    }
    if (pointsMsg) {
      setTimeout(() => {
        addNotification(pointsMsg, "success");
      }, 800);
    }
  };

  // Add Comment Handler
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportId || !newCommentText.trim()) return;
    if (newCommentText.length > 500) {
      addNotification("O comentário excede o limite de 500 caracteres.", "warning");
      return;
    }

    let pointsMsg = "";
    const updated = reports.map(r => {
      if (r.id === selectedReportId) {
        const comment: Comment = {
          id: String(Date.now()),
          author: currentUserRole === "authority" ? "Gestor Público (Resposta Oficial)" : "Visitante (Cidadão)",
          role: currentUserRole === "authority" ? "authority" : "citizen",
          text: newCommentText.trim(),
          timestamp: new Date().toLocaleString("pt-BR")
        };
        const updatedComments = r.comments ? [...r.comments, comment] : [comment];
        
        // Notify original creator (R009 - acceptance criteria 6)
        addNotification(`Notificação: Nova interação na ocorrência ${r.protocol}!`, "info");
        
        // If it's an official reply, notify followers (R008 - acceptance criteria 5)
        if (currentUserRole === "authority" && r.followers?.includes("Visitante")) {
          setTimeout(() => {
            addNotification(`Notificação (Seguindo): Resposta Oficial adicionada no protocolo ${r.protocol}!`, "success");
          }, 1500);
        }

        // If it's an official reply, credit points to citizen comment author
        if (currentUserRole === "authority" && r.comments && r.comments.length > 0) {
          // Find last citizen comment
          const lastCitizenComment = [...r.comments].reverse().find(c => c.role === "citizen");
          if (lastCitizenComment && (lastCitizenComment.author.includes("Visitante") || lastCitizenComment.author.includes("Luís Silva"))) {
            const res = addPoints("Comentário respondido pelo poder público", 20, `Resposta oficial no protocolo ${r.protocol}`);
            pointsMsg = res.msg;
          }
        }

        return {
          ...r,
          comments: updatedComments
        };
      }
      return r;
    });

    saveReports(updated);
    setNewCommentText("");
    addNotification("Comentário publicado com sucesso!", "success");
    if (pointsMsg) {
      setTimeout(() => {
        addNotification(pointsMsg, "success");
      }, 1000);
    }
  };

  // Delete Comment Handler
  const handleDeleteComment = (reportId: string, commentId: string) => {
    const updated = reports.map(r => {
      if (r.id === reportId) {
        return {
          ...r,
          comments: r.comments.filter(c => c.id !== commentId)
        };
      }
      return r;
    });
    saveReports(updated);
    addNotification("Comentário removido.", "info");
  };

  // Moderation Actions with Notifications
  const handleApproveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport) return;
    
    let pointsMsg = "";
    const updated = reports.map(r => {
      if (r.id === selectedReport.id) {
        const newLog: AuditLogEntry = {
          id: String(Date.now()),
          action: `Ocorrência aprovada e encaminhada para a ${selectedSecretariat}`,
          user: "Moderador (Você)",
          timestamp: new Date().toLocaleString("pt-BR"),
          notes: approvalNotes.trim() ? approvalNotes.trim() : "Relato consistente com evidências válidas. Encaminhado para providências."
        };

        // Notify followers (R008 - acceptance criteria 5)
        if (r.followers?.includes("Visitante")) {
          setTimeout(() => {
            addNotification(`Notificação (Seguindo): O status do protocolo ${r.protocol} foi atualizado para 'Em andamento'!`, "info");
          }, 1500);
        }

        let nextValidated = r.validated;
        if (!r.validated && (r.user === "Luís Silva" || r.user === "Cidadão Identificado" || r.user?.includes("Luís"))) {
          const res = addPoints("Denúncia Validada", 50, `Protocolo ${r.protocol}`, r.urgency);
          pointsMsg = res.msg;
          nextValidated = true;
        }

        return {
          ...r,
          status: "Em andamento" as const,
          secretariat: selectedSecretariat,
          validated: nextValidated,
          auditLog: [...r.auditLog, newLog]
        };
      }
      return r;
    });

    saveReports(updated);
    setApprovalNotes("");
    setActiveAction(null);
    addNotification(`Ocorrência aprovada e direcionada à ${selectedSecretariat}!`, "success");
    if (pointsMsg) {
      setTimeout(() => {
        addNotification(pointsMsg, "success");
      }, 800);
    }
  };

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport) return;

    let pointsMsg = "";
    const updated = reports.map(r => {
      if (r.id === selectedReport.id) {
        const newLog: AuditLogEntry = {
          id: String(Date.now()),
          action: "Ocorrência resolvida",
          user: "Gestor Público (Você)",
          timestamp: new Date().toLocaleString("pt-BR"),
          notes: resolutionNotesText.trim() ? resolutionNotesText.trim() : "Ocorrência concluída e resolvida com sucesso."
        };

        // Notify followers
        if (r.followers?.includes("Visitante")) {
          setTimeout(() => {
            addNotification(`Notificação (Seguindo): O protocolo ${r.protocol} foi resolvido!`, "success");
          }, 1500);
        }

        let nextValidated = r.validated;
        if (!r.validated && (r.user === "Luís Silva" || r.user === "Cidadão Identificado" || r.user?.includes("Luís"))) {
          const res = addPoints("Denúncia Validada", 50, `Protocolo ${r.protocol}`, r.urgency);
          pointsMsg = res.msg;
          nextValidated = true;
        }

        return {
          ...r,
          status: "Resolvida" as const,
          assignedTech: resolutionTech.trim() ? resolutionTech.trim() : "Equipe Técnica Municipal",
          validated: nextValidated,
          auditLog: [...r.auditLog, newLog]
        };
      }
      return r;
    });

    saveReports(updated);
    setResolutionNotesText("");
    setResolutionTech("");
    setActiveAction(null);
    addNotification("Ocorrência marcada como Resolvida!", "success");
    if (pointsMsg) {
      setTimeout(() => {
        addNotification(pointsMsg, "success");
      }, 800);
    }
  };

  const handleRequestInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport || !infoRequestText.trim()) return;

    const updated = reports.map(r => {
      if (r.id === selectedReport.id) {
        const newLog: AuditLogEntry = {
          id: String(Date.now()),
          action: "Informações adicionais solicitadas ao cidadão",
          user: "Moderador (Você)",
          timestamp: new Date().toLocaleString("pt-BR"),
          notes: `Solicitação: ${infoRequestText}`
        };

        // Notify followers (R008 - acceptance criteria 5)
        if (r.followers?.includes("Visitante")) {
          setTimeout(() => {
            addNotification(`Notificação (Seguindo): Novo status 'Info requerida' no protocolo ${r.protocol}!`, "info");
          }, 1500);
        }

        return {
          ...r,
          status: "Info requerida" as const,
          auditLog: [...r.auditLog, newLog]
        };
      }
      return r;
    });

    saveReports(updated);
    setInfoRequestText("");
    setActiveAction(null);
    addNotification("Solicitação de informações registrada!", "success");
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport || !rejectionReason) {
      alert("Por favor, selecione o motivo da rejeição.");
      return;
    }

    let pointsMsg = "";
    const updated = reports.map(r => {
      if (r.id === selectedReport.id) {
        const newLog: AuditLogEntry = {
          id: String(Date.now()),
          action: `Ocorrência rejeitada (Motivo: ${rejectionReason})`,
          user: "Moderador (Você)",
          timestamp: new Date().toLocaleString("pt-BR"),
          notes: rejectionNotes.trim() ? rejectionNotes.trim() : undefined
        };

        // Notify followers (R008 - acceptance criteria 5)
        if (r.followers?.includes("Visitante")) {
          setTimeout(() => {
            addNotification(`Notificação (Seguindo): O protocolo ${r.protocol} foi rejeitado. Motivo: ${rejectionReason}`, "warning");
          }, 1500);
        }

        let nextValidated = r.validated;
        if (rejectionReason === "Trote / Notícia falsa") {
          // Rule: Points chargeback (audit) if it was previously validated and belongs to Luís Silva
          if (r.validated && (r.user === "Luís Silva" || r.user === "Cidadão Identificado" || r.user?.includes("Luís"))) {
            // Calculate base validation points to estornar
            let baseValPoints = 50;
            if (r.urgency === "Alta") baseValPoints = 75;
            else if (r.urgency === "Baixa") baseValPoints = 40;

            // Also estornar points from supports
            const supportPoints = (r.supports || 0) * 10;
            const totalPointsToEstornar = baseValPoints + supportPoints;

            const res = removePoints("Denúncia Fake News (Estorno)", totalPointsToEstornar, `Ocorrência marcada como Fake News. Protocolo: ${r.protocol}`);
            pointsMsg = res.msg;
          }
          nextValidated = false;
        }

        return {
          ...r,
          status: "Rejeitada" as const,
          validated: nextValidated,
          auditLog: [...r.auditLog, newLog]
        };
      }
      return r;
    });

    saveReports(updated);
    setRejectionReason("");
    setRejectionNotes("");
    setActiveAction(null);
    addNotification("Ocorrência rejeitada e arquivada.", "info");
    if (pointsMsg) {
      setTimeout(() => {
        addNotification(pointsMsg, "warning");
      }, 800);
    }
  };

  // Mark Comment Useful handler
  const handleMarkCommentUseful = (reportId: string, commentId: string) => {
    let pointsMsg = "";
    const updated = reports.map(r => {
      if (r.id === reportId) {
        const updatedComments = r.comments.map(c => {
          if (c.id === commentId) {
            const nextUseful = !(c as any).useful;
            const usefulCount = (c as any).usefulCount || 0;
            
            // Check points reward if comment belongs to Luís Silva
            if (c.author.includes("Visitante") || c.author.includes("Luís Silva")) {
              if (nextUseful) {
                const res = addPoints("Comentário Útil", 15, `Comentário no protocolo ${r.protocol}`);
                pointsMsg = res.msg;
              } else {
                const res = removePoints("Comentário Desmarcado", 15, `Comentário útil desfeito no protocolo ${r.protocol}`);
                pointsMsg = res.msg;
              }
            }
            
            return {
              ...c,
              useful: nextUseful,
              usefulCount: nextUseful ? usefulCount + 1 : Math.max(0, usefulCount - 1)
            };
          }
          return c;
        });
        return {
          ...r,
          comments: updatedComments
        };
      }
      return r;
    });

    saveReports(updated);
    if (pointsMsg) {
      addNotification(pointsMsg, "success");
    } else {
      addNotification("Comentário marcado como útil!", "info");
    }
  };

  const getCommentAuthorBadge = (author: string) => {
    if (author.includes("Gestor") || author.includes("Oficial")) {
      return null;
    }
    if (author.includes("Mariana")) {
      return "Guardião da Cidade";
    }
    if (author.includes("Carlos")) {
      return "Guardião da Cidade";
    }
    if (author.includes("Ana")) {
      return "Fiscal do Bairro";
    }
    if (author.includes("Visitante") || author.includes("Luís")) {
      const profile = getUserProfile();
      return profile.badge;
    }
    return "Cidadão Iniciante";
  };

  const getCommentBadgeStyle = (b: string) => {
    switch (b) {
      case "Guardião da Cidade":
        return "bg-amber-100 text-amber-700 border-amber-300 font-bold";
      case "Fiscal do Bairro":
        return "bg-blue-100 text-blue-700 border-blue-300 font-bold";
      default:
        return "bg-slate-100 text-slate-500 border-slate-200";
    }
  };

  const handleGroupReportsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport || !targetParentId) {
      alert("Por favor, selecione a ocorrência principal.");
      return;
    }

    const parent = reports.find(r => r.id === targetParentId);
    if (!parent) return;
    
    const updated = reports.map(r => {
      if (r.id === selectedReport.id) {
        const newLog: AuditLogEntry = {
          id: String(Date.now()),
          action: `Ocorrência agrupada sob o protocolo pai ${parent.protocol}`,
          user: "Moderador (Você)",
          timestamp: new Date().toLocaleString("pt-BR"),
          notes: "Relato duplicado anexado à ordem de serviço principal para otimização de equipes públicas."
        };

        // Notify followers
        if (r.followers?.includes("Visitante")) {
          setTimeout(() => {
            addNotification(`Notificação (Seguindo): O protocolo ${r.protocol} foi agrupado sob ${parent.protocol}!`, "info");
          }, 1500);
        }

        return {
          ...r,
          status: "Agrupada" as const,
          auditLog: [...r.auditLog, newLog]
        };
      }
      if (r.id === parent.id) {
        const newLog: AuditLogEntry = {
          id: String(Date.now() + 1),
          action: `Ocorrência duplicada anexada: ${selectedReport.protocol}`,
          user: "Moderador (Você)",
          timestamp: new Date().toLocaleString("pt-BR"),
          notes: `O relato ${selectedReport.protocol} foi anexado a este protocolo para evitar ordens de serviço redundantes.`
        };
        return {
          ...r,
          auditLog: [...r.auditLog, newLog]
        };
      }
      return r;
    });
    
    saveReports(updated);
    setTargetParentId("");
    setActiveAction(null);
    addNotification("Ocorrências duplicadas agrupadas com sucesso!", "success");
  };

  // Check for duplicity: active reports of same category within 50 meters
  const checkDuplicity = (current: ReportRecord) => {
    return reports.some(r => {
      if (r.id === current.id || r.category !== current.category || r.status === "Rejeitada" || r.status === "Agrupada") {
        return false;
      }
      if (r.position && current.position) {
        const dist = getDistanceInMeters(r.position.lat, r.position.lng, current.position.lat, current.position.lng);
        return dist <= 50;
      }
      return r.address.split(",")[0].toLowerCase() === current.address.split(",")[0].toLowerCase();
    });
  };

  // Get specific duplicates lists with distance calculations
  const getDuplicates = (current: ReportRecord) => {
    return reports.filter(r => {
      if (r.id === current.id || r.category !== current.category || r.status === "Rejeitada" || r.status === "Agrupada") {
        return false;
      }
      if (r.position && current.position) {
        const dist = getDistanceInMeters(r.position.lat, r.position.lng, current.position.lat, current.position.lng);
        return dist <= 50;
      }
      return r.address.split(",")[0].toLowerCase() === current.address.split(",")[0].toLowerCase();
    }).map(r => {
      let distanceText = "Mesma rua (local aproximado)";
      if (r.position && current.position) {
        const dist = getDistanceInMeters(r.position.lat, r.position.lng, current.position.lat, current.position.lng);
        distanceText = `Aproximadamente ${dist.toFixed(1)} metros de distância`;
      }
      return { report: r, distanceText };
    });
  };

  // Check if report location coordinates are within SP boundaries
  const isInSãoPaulo = (report: ReportRecord) => {
    if (!report.position) return true;
    const { lat, lng } = report.position;
    return lat >= -24.0084 && lat <= -23.3569 && lng >= -46.8262 && lng <= -46.3651;
  };

  // Math projection from SP coordinates to SVG ViewBox (800x500)
  const projectCoords = (lat: number, lng: number) => {
    const minLat = -23.65;
    const maxLat = -23.50;
    const minLng = -46.75;
    const maxLng = -46.55;

    const x = ((lng - minLng) / (maxLng - minLng)) * 800;
    const y = 500 - ((lat - minLat) / (maxLat - minLat)) * 500;

    const isOut = lat < minLat || lat > maxLat || lng < minLng || lng > maxLng;
    
    if (isOut) {
      return { x: 720, y: 445, isOut: true };
    }

    return { x, y, isOut: false };
  };

  // Filter reports
  const filteredReports = reports.filter(r => {
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(r.category);
    const matchesStatus = statusFilter === "todos" || r.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesSearch = r.category.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.protocol.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  // Sort reports
  const sortedReports = [...filteredReports].sort((a, b) => {
    if (sortBy === "supports") {
      return b.supports - a.supports;
    }
    return Number(b.id) - Number(a.id);
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Em andamento": return "bg-blue-50 text-blue-700 border-blue-200";
      case "Resolvida": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Rejeitada": return "bg-red-50 text-red-700 border-red-200";
      case "Info requerida": return "bg-purple-50 text-purple-700 border-purple-200";
      case "Agrupada": return "bg-slate-100 text-slate-650 border-slate-300";
      default: return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "Alta": return "bg-red-100 text-red-800 border-red-200";
      case "Média": return "bg-amber-100 text-amber-800 border-amber-200";
      default: return "bg-slate-100 text-slate-800 border-slate-250";
    }
  };

  const handleToggleCategory = (cat: string) => {
    if (selectedCategories.includes(cat)) {
      setSelectedCategories(prev => prev.filter(c => c !== cat));
    } else {
      setSelectedCategories(prev => [...prev, cat]);
    }
  };

  // Renders the occurrence details side pane
  const renderDetailsPane = () => {
    if (!selectedReport) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-sm">
          <AlertCircle className="h-10 w-10 text-slate-300 mb-2" />
          <span>Nenhuma ocorrência selecionada. Escolha uma ocorrência para ver as informações detalhadas.</span>
        </div>
      );
    }

    const hasDuplicity = checkDuplicity(selectedReport);
    const isHighRelevance = selectedReport.supports >= 50;

    return (
      <div className="space-y-6 text-left">
        
        {/* Header Info */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <span className="text-[9px] font-mono font-bold text-slate-400 tracking-wider uppercase bg-slate-50 border border-slate-250 px-2 py-0.5 rounded">
              Protocolo: {selectedReport.protocol}
            </span>
            <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
              <h2 className="text-lg font-bold text-slate-900 leading-tight">{selectedReport.category}</h2>
              {isHighRelevance && (
                <span className="inline-flex items-center space-x-1 bg-red-50 text-red-700 border border-red-200 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full select-none animate-pulse">
                  🔥 Reclamação Coletiva
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              <span>Registrado em: {selectedReport.date}</span>
            </p>
          </div>
          
          <div className="flex flex-col items-end space-y-2 self-stretch sm:self-start">
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getStatusStyle(selectedReport.status)}`}>
              {selectedReport.status}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getUrgencyBadge(selectedReport.urgency)}`}>
              Urgência: {selectedReport.urgency}
            </span>
          </div>
        </div>

        {/* R008: Supports Counter & Follower Status card */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center bg-slate-50 border border-slate-200 rounded-xl p-4 gap-4 text-xs">
          <div className="space-y-1 text-left">
            <p className="font-semibold text-slate-800 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-blue-600" />
              <span>Relevância Comunitária: {selectedReport.supports} apoios</span>
            </p>
            <p className="text-[10px] text-slate-400 font-medium">
              {selectedReport.followers?.includes("Visitante") 
                ? "🔔 Você apoia este relato. Você é um Seguidor e receberá notificações." 
                : "Clique no botão ao lado para apoiar e acompanhar o andamento do caso."}
            </p>
          </div>
          
          <button
            onClick={() => handleSupport(selectedReport.id)}
            className={`inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition border ${
              selectedReport.supported 
                ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20" 
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-350"
            }`}
          >
            <ThumbsUp className="h-4 w-4" />
            <span>{selectedReport.supported ? "Desfazer Apoio" : "Apoiar Problema"}</span>
          </button>
        </div>

        {/* Duplicate Alert flag */}
        {hasDuplicity && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start justify-between gap-4 text-amber-800 text-xs">
            <div className="flex items-start space-x-2.5">
              <ShieldAlert className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5 animate-pulse" />
              <div>
                <p className="font-bold text-amber-900">Alerta de Duplicidade Detectado</p>
                <p className="text-slate-650 text-[10px] mt-0.5 leading-normal">
                  Detectamos outros relatos de "{selectedReport.category}" em um raio de 50 metros. Você pode agrupar esta denúncia sob uma já existente para otimizar o trabalho das equipes de serviço público.
                </p>
              </div>
            </div>
            {currentUserRole === "authority" && (
              <Button 
                onClick={() => setActiveAction(activeAction === "group" ? null : "group")}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] px-2.5 py-1 flex items-center gap-1 border-none h-auto shrink-0 self-center"
              >
                <Layers className="h-3 w-3" />
                <span>Agrupar</span>
              </Button>
            )}
          </div>
        )}

        {/* Evidence Media & Metadata block */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
            <FileImage className="h-4 w-4 text-blue-600" /> Evidência Enviada & Otimização
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 bg-slate-50 border border-slate-100 rounded-xl p-4">
            {/* Photo Preview card */}
            <div className="sm:col-span-5 relative group overflow-hidden border border-slate-200 rounded-lg bg-slate-200 h-36 flex items-center justify-center">
              {selectedReport.imageUrl ? (
                <>
                  <img 
                    src={selectedReport.imageUrl} 
                    alt="Evidência" 
                    className="h-full w-full object-cover rounded-lg"
                  />
                  <button 
                    onClick={() => setIsZoomed(true)}
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition text-xs font-semibold focus:outline-none"
                  >
                    <Eye className="h-4 w-4 mr-1" /> Ampliar Foto
                  </button>
                </>
              ) : (
                <div className="text-slate-400 flex flex-col items-center justify-center text-[10px]">
                  <FileImage className="h-8 w-8 text-slate-300 mb-1" />
                  <span>Sem imagem anexada</span>
                </div>
              )}
            </div>

            {/* Sizing & Capture EXIF Metadata */}
            <div className="sm:col-span-7 flex flex-col justify-between text-xs space-y-2 text-slate-600">
              <div className="space-y-1.5">
                <p className="font-semibold text-slate-800 border-b border-slate-200 pb-1 uppercase tracking-wider text-[9px]">Metadados Básicos (EXIF)</p>
                <p className="flex justify-between">
                  <span className="text-slate-400">Data de Captura:</span>
                  <span className="font-semibold text-slate-700">{selectedReport.metadata?.captureDate || selectedReport.date}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-slate-400">Dispositivo:</span>
                  <span className="font-semibold text-slate-700">{selectedReport.metadata?.device || "Não identificado"}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-slate-400">Dimensões/Formato:</span>
                  <span className="font-semibold text-slate-700">{selectedReport.metadata?.resolution || "1920x1080 (PNG)"}</span>
                </p>
              </div>

              {selectedReport.originalSizeText && (
                <div className="bg-blue-50/50 border border-blue-150 p-2 rounded text-[10px] space-y-0.5 text-blue-800">
                  <p className="flex justify-between font-semibold">
                    <span>Original: {selectedReport.originalSizeText}</span>
                    <span className="text-slate-300">|</span>
                    <span className="text-emerald-700">Otimizada: {selectedReport.compressedSizeText}</span>
                  </p>
                  <p className="text-[9px] text-slate-400 font-medium">
                    Redução automática de <span className="font-bold text-emerald-600">{selectedReport.reductionText || "0%"}</span> no navegador do cidadão.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Geolocalisation Check & Map Preview (EXIF simulator) */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
            <MapPin className="h-4 w-4 text-blue-600" /> Validação de Cobertura Geográfica
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 bg-slate-50 border border-slate-100 rounded-xl p-4">
            {/* Real Map iframe */}
            <div className="sm:col-span-5 h-32 border border-slate-200 rounded-lg relative overflow-hidden bg-slate-100 select-none">
              {selectedReport.position ? (
                <iframe
                  src={`https://maps.google.com/maps?q=${selectedReport.position.lat},${selectedReport.position.lng}&z=15&output=embed`}
                  className="w-full h-full border-none"
                  allowFullScreen
                  loading="lazy"
                ></iframe>
              ) : (
                <iframe
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(selectedReport.address)}&z=15&output=embed`}
                  className="w-full h-full border-none"
                  allowFullScreen
                  loading="lazy"
                ></iframe>
              )}
            </div>

            {/* Coverage Verification Details */}
            <div className="sm:col-span-7 flex flex-col justify-between text-xs space-y-2 text-slate-600">
              <div className="space-y-1.5">
                <p className="font-semibold text-slate-800 border-b border-slate-200 pb-1 uppercase tracking-wider text-[9px]">Localização Cadastrada</p>
                <p className="text-slate-700 leading-normal font-medium">{selectedReport.address}</p>
                {selectedReport.position && (
                  <p className="text-[9px] text-mono text-slate-400">
                    GPS: {selectedReport.position.lat.toFixed(5)}, {selectedReport.position.lng.toFixed(5)}
                  </p>
                )}
              </div>

              {isInSãoPaulo(selectedReport) ? (
                <div className="bg-emerald-50 border border-emerald-100 rounded p-2 flex items-center gap-1.5 text-[10px] text-emerald-800 font-semibold">
                  <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>Área de Cobertura Homologada (Atendimento Municipal SP)</span>
                </div>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded p-2 flex flex-col gap-1 text-[10px] text-red-800 font-semibold">
                  <div className="flex items-center gap-1">
                    <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                    <span>Fora da Área de Cobertura Municipal!</span>
                  </div>
                  <p className="text-[9px] text-slate-500 font-normal leading-tight">
                    Esta ocorrência está localizada fora dos limites de atendimento da Prefeitura de São Paulo.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
            <FileText className="h-4 w-4 text-blue-600" /> Detalhes do Relato
          </h3>
          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 p-4 rounded-xl leading-relaxed whitespace-pre-wrap">
            {selectedReport.description}
          </p>
        </div>

        {/* R009: Comments & Discussion Section */}
        <div className="border-t border-slate-150 pt-5 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <MessageSquare className="h-4 w-4 text-blue-600" /> Discussão Comunitária ({selectedReport.comments?.length || 0})
            </h3>
            <span className="text-[9px] bg-slate-100 text-slate-400 font-bold px-2 py-0.5 rounded-full select-none">LGPD Protegido</span>
          </div>

          {/* Comments Feed */}
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {!selectedReport.comments || selectedReport.comments.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2 text-center">Nenhum comentário enviado ainda. Seja o primeiro a comentar!</p>
            ) : (
              selectedReport.comments.map((comment) => {
                const isOfficial = comment.role === "authority";
                const isOwnComment = comment.author.includes("Visitante");
                const canDelete = currentUserRole === "authority" || isOwnComment;
                const authorBadge = getCommentAuthorBadge(comment.author);
                
                return (
                  <div 
                    key={comment.id} 
                    className={`p-3 rounded-lg border text-xs transition space-y-1.5 ${
                      isOfficial 
                        ? "bg-blue-50/70 border-blue-200 shadow-sm" 
                        : "bg-slate-50 border-slate-100"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                        <span className={`font-bold ${isOfficial ? "text-blue-800" : "text-slate-800"}`}>
                          {comment.author}
                        </span>
                        {authorBadge && (
                          <span className={`text-[8px] font-semibold px-1 py-0.2 rounded border uppercase tracking-wider ${getCommentBadgeStyle(authorBadge)}`}>
                            {authorBadge}
                          </span>
                        )}
                        {isOfficial && (
                          <span className="bg-blue-600 text-white text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider select-none">
                            Resposta Oficial
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 text-[10px] text-slate-400">
                        <span>{comment.timestamp}</span>
                        {canDelete && (
                          <button 
                            onClick={() => handleDeleteComment(selectedReport.id, comment.id)}
                            className="text-red-500 hover:text-red-700 font-semibold transition"
                            title="Excluir este comentário"
                          >
                            Excluir
                          </button>
                        )}
                      </div>
                    </div>
                    <p className={`leading-relaxed whitespace-pre-wrap ${isOfficial ? "text-blue-900" : "text-slate-600"}`}>
                      {comment.text}
                    </p>
                    {!isOfficial && (
                      <div className="flex items-center space-x-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => handleMarkCommentUseful(selectedReport.id, comment.id)}
                          className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border transition ${
                            (comment as any).useful
                              ? "bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm font-bold"
                              : "bg-white text-slate-550 border-slate-200 hover:bg-slate-50 hover:text-slate-700"
                          }`}
                        >
                          <span>👍 {(comment as any).usefulCount || 0} Útil</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Add comment form */}
          <form onSubmit={handleAddComment} className="space-y-3">
            <div className="relative">
              <textarea
                rows={2}
                maxLength={500}
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                placeholder={
                  currentUserRole === "authority"
                    ? "Escreva um esclarecimento público em nome da secretaria municipal..."
                    : "Escreva observações ou novos detalhes do problema para a vizinhança..."
                }
                className="w-full text-xs bg-white border border-slate-200 rounded-lg p-3 pr-16 focus:ring-1 focus:ring-slate-900 focus:outline-none placeholder-slate-400 text-slate-850"
                required
              />
              <span className="absolute bottom-2.5 right-3 text-[9px] text-slate-400 font-bold select-none">
                {500 - newCommentText.length} restando
              </span>
            </div>

            <div className="flex justify-between items-center gap-4">
              <p className="text-[10px] text-slate-400 leading-tight">
                {currentUserRole === "authority" 
                  ? "Identificado como: Órgão Municipal (Resposta Oficial)" 
                  : "Identificado como: Visitante Logado (Cidadão)"}
              </p>
              <Button
                type="submit"
                disabled={!newCommentText.trim()}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-1.5 h-auto border-none shadow-sm rounded-md"
              >
                Enviar
              </Button>
            </div>
          </form>
        </div>

        {/* Moderation Controls (Approve, Info, Reject) - Locked if finalized or if user is citizen */}
        {selectedReport.status !== "Agrupada" && selectedReport.status !== "Rejeitada" && selectedReport.status !== "Resolvida" ? (
          <div className="border-t border-slate-100 pt-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
              <Settings className="h-4 w-4 text-blue-600" /> Ações do Triador
            </h3>
            
            {currentUserRole === "citizen" ? (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-400 text-[10px] italic">
                <span>Nota: Apenas Gestores Públicos podem acessar ferramentas de triagem e encaminhamento técnico.</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2.5">
                  {selectedReport.status === "Em andamento" ? (
                    <Button 
                      onClick={() => setActiveAction(activeAction === "resolve" ? null : "resolve")}
                      className={`flex-1 min-w-[120px] font-semibold text-xs border rounded-md py-2 transition-all ${
                        activeAction === "resolve"
                          ? "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700"
                          : "bg-white text-emerald-650 border-emerald-200 hover:bg-emerald-50"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1.5" /> Resolver Ocorrência
                    </Button>
                  ) : (
                    <Button 
                      onClick={() => setActiveAction(activeAction === "approve" ? null : "approve")}
                      className={`flex-1 min-w-[120px] font-semibold text-xs border rounded-md py-2 transition-all ${
                        activeAction === "approve"
                          ? "bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                          : "bg-white text-blue-600 border-blue-200 hover:bg-blue-50"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1.5" /> Aprovar Relato
                    </Button>
                  )}
                  <Button 
                    onClick={() => setActiveAction(activeAction === "info" ? null : "info")}
                    className={`flex-1 min-w-[120px] font-semibold text-xs border rounded-md py-2 transition-all ${
                      activeAction === "info"
                        ? "bg-purple-600 text-white border-purple-600 hover:bg-purple-700"
                        : "bg-white text-purple-600 border-purple-200 hover:bg-purple-50"
                    }`}
                  >
                    <Info className="h-4 w-4 mr-1.5" /> Solicitar Info
                  </Button>
                  <Button 
                    onClick={() => setActiveAction(activeAction === "reject" ? null : "reject")}
                    className={`flex-1 min-w-[120px] font-semibold text-xs border rounded-md py-2 transition-all ${
                      activeAction === "reject"
                        ? "bg-red-600 text-white border-red-600 hover:bg-red-700"
                        : "bg-white text-red-600 border-red-200 hover:bg-red-50"
                    }`}
                  >
                    <XCircle className="h-4 w-4 mr-1.5" /> Rejeitar Ocorrência
                  </Button>
                </div>

                {/* Subforms based on selected action */}
                {activeAction === "approve" && (
                  <form onSubmit={handleApproveSubmit} className="p-4 bg-blue-50/50 border border-blue-150 rounded-xl space-y-3 animate-in slide-in-from-top-2 duration-200">
                    <p className="text-xs text-blue-800 font-semibold">Homologação & Direcionamento à Secretaria</p>
                    
                    <div className="space-y-1 text-left">
                      <Label htmlFor="secretariat" className="text-[10px] text-slate-500 font-semibold">Secretaria Responsável *</Label>
                      <select
                        id="secretariat"
                        value={selectedSecretariat}
                        onChange={(e) => setSelectedSecretariat(e.target.value)}
                        className="w-full rounded-md border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:ring-blue-500 focus:outline-none"
                        required
                      >
                        <option value="Secretaria de Infraestrutura Urbana e Obras (SIURB)">Secretaria de Infraestrutura Urbana e Obras (SIURB)</option>
                        <option value="Secretaria Municipal de Mobilidade e Trânsito (SMT)">Secretaria Municipal de Mobilidade e Trânsito (SMT)</option>
                        <option value="Secretaria Municipal de Habitação (SEHAB)">Secretaria Municipal de Habitação (SEHAB)</option>
                        <option value="Secretaria do Verde e do Meio Ambiente (SVMA)">Secretaria do Verde e do Meio Ambiente (SVMA)</option>
                        <option value="Secretaria Municipal de Serviços Urbanos (SMSU)">Secretaria Municipal de Serviços Urbanos (SMSU)</option>
                      </select>
                    </div>

                    <div className="space-y-1 text-left">
                      <Label htmlFor="approvalNotes" className="text-[10px] text-slate-500 font-semibold">Parecer Técnico / Notas de Encaminhamento</Label>
                      <textarea
                        id="approvalNotes"
                        rows={2}
                        placeholder="Insira observações de parecer técnico para a secretaria pública (ex: Buraco na via com alta criticidade, necessita asfalto urgente)."
                        value={approvalNotes}
                        onChange={(e) => setApprovalNotes(e.target.value)}
                        className="w-full rounded-md border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-1.5 border-none">
                        Confirmar e Encaminhar
                      </Button>
                      <Button type="button" onClick={() => setActiveAction(null)} className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs px-4 py-1.5">
                        Cancelar
                      </Button>
                    </div>
                  </form>
                )}

                {activeAction === "resolve" && (
                  <form onSubmit={handleResolveSubmit} className="p-4 bg-emerald-50/50 border border-emerald-150 rounded-xl space-y-3 animate-in slide-in-from-top-2 duration-200">
                    <p className="text-xs text-emerald-800 font-semibold">Conclusão e Resolução da Ocorrência</p>
                    
                    <div className="space-y-1 text-left">
                      <Label htmlFor="resolutionTech" className="text-[10px] text-slate-500 font-semibold">Técnico / Equipe Responsável</Label>
                      <Input
                        id="resolutionTech"
                        placeholder="Ex: Equipe de Reparo SIURB / Subprefeitura Pinheiros"
                        value={resolutionTech}
                        onChange={(e) => setResolutionTech(e.target.value)}
                        className="bg-white border-slate-200 text-slate-900 text-xs py-1.5 focus:ring-emerald-600 focus:border-emerald-600"
                      />
                    </div>

                    <div className="space-y-1 text-left">
                      <Label htmlFor="resolutionNotesText" className="text-[10px] text-slate-500 font-semibold">Notas de Encerramento (Público) *</Label>
                      <textarea
                        id="resolutionNotesText"
                        rows={2}
                        placeholder="Descreva a ação de zeladoria realizada para solucionar o problema."
                        value={resolutionNotesText}
                        onChange={(e) => setResolutionNotesText(e.target.value)}
                        className="w-full rounded-md border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:ring-emerald-500 focus:outline-none"
                        required
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-4 py-1.5 border-none">
                        Confirmar Resolução
                      </Button>
                      <Button type="button" onClick={() => setActiveAction(null)} className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs px-4 py-1.5">
                        Cancelar
                      </Button>
                    </div>
                  </form>
                )}

                {activeAction === "info" && (
                  <form onSubmit={handleRequestInfoSubmit} className="p-4 bg-purple-50/50 border border-purple-150 rounded-xl space-y-3 animate-in slide-in-from-top-2 duration-200">
                    <p className="text-xs text-purple-800 font-semibold">Solicitação de Informações Adicionais</p>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Escreva abaixo as dúvidas ou complementos que o cidadão deve enviar (ex: "Favor tirar uma foto de um ângulo mais amplo"). O status mudará para <strong>"Info requerida"</strong>.
                    </p>
                    <Input 
                      placeholder="Descreva o que o cidadão precisa fornecer..."
                      value={infoRequestText}
                      onChange={(e) => setInfoRequestText(e.target.value)}
                      className="bg-white border-slate-200 text-slate-900 text-xs py-1.5 focus:ring-purple-600"
                      required
                    />
                    <div className="flex gap-2">
                      <Button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white text-xs px-4 py-1.5 border-none">
                        Notificar Cidadão
                      </Button>
                      <Button type="button" onClick={() => setActiveAction(null)} className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs px-4 py-1.5">
                        Cancelar
                      </Button>
                    </div>
                  </form>
                )}

                {activeAction === "reject" && (
                  <form onSubmit={handleRejectSubmit} className="p-4 bg-red-50/50 border border-red-150 rounded-xl space-y-3 animate-in slide-in-from-top-2 duration-200">
                    <p className="text-xs text-red-800 font-semibold">Justificativa de Rejeição / Relato Falso</p>
                    
                    <div className="space-y-1 text-left">
                      <Label htmlFor="rejectReason" className="text-[10px] text-slate-500 font-semibold">Motivo da Rejeição (Obrigatório) *</Label>
                      <select
                        id="rejectReason"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        className="w-full rounded-md border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:ring-red-500 focus:outline-none"
                        required
                      >
                        <option value="" disabled>Selecione um motivo técnico</option>
                        <option value="Foto irrelevante ou sem sentido">Foto irrelevante ou sem sentido</option>
                        <option value="Localização incorreta / Fora de cobertura">Localização incorreta / Fora de cobertura</option>
                        <option value="Trote / Notícia falsa">Trote / Notícia falsa</option>
                        <option value="Ocorrência duplicada agrupada">Ocorrência duplicada agrupada</option>
                      </select>
                    </div>

                    <div className="space-y-1 text-left">
                      <Label htmlFor="rejectNotes" className="text-[10px] text-slate-500 font-semibold">Observações e Parecer Interno</Label>
                      <textarea
                        id="rejectNotes"
                        rows={2}
                        placeholder="Insira detalhes adicionais sobre a rejeição (Ex: Foto exibe conteúdo sem relação com infraestrutura pública)."
                        value={rejectionNotes}
                        onChange={(e) => setRejectionNotes(e.target.value)}
                        className="w-full rounded-md border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:ring-red-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" className="bg-red-600 hover:bg-red-700 text-white text-xs px-4 py-1.5 border-none">
                        Confirmar Rejeição
                      </Button>
                      <Button type="button" onClick={() => setActiveAction(null)} className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs px-4 py-1.5">
                        Cancelar
                      </Button>
                    </div>
                  </form>
                )}

                {activeAction === "group" && (
                  <form onSubmit={handleGroupReportsSubmit} className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3 animate-in slide-in-from-top-2 duration-200">
                    <p className="text-xs text-amber-800 font-semibold flex items-center gap-1">
                      <Layers className="h-4 w-4" /> Agrupar com Ocorrência Principal (Duplicada)
                    </p>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Esta ocorrência será marcada como <strong>"Agrupada"</strong> sob um relato principal correspondente, vinculando-se à mesma ordem de serviço ativa.
                    </p>
                    
                    <div className="space-y-1 text-left">
                      <Label htmlFor="parentReport" className="text-[10px] text-slate-500 font-semibold">Ocorrência Principal Ativa *</Label>
                      <select
                        id="parentReport"
                        value={targetParentId}
                        onChange={(e) => setTargetParentId(e.target.value)}
                        className="w-full rounded-md border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:ring-amber-500 focus:outline-none"
                        required
                      >
                        <option value="" disabled>Selecione a ocorrência pai...</option>
                        {getDuplicates(selectedReport).map(({ report, distanceText }) => (
                          <option key={report.id} value={report.id}>
                            [{report.protocol}] {report.address.split(",")[0]} ({distanceText})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white text-xs px-4 py-1.5 border-none">
                        Confirmar Vínculo
                      </Button>
                      <Button type="button" onClick={() => setActiveAction(null)} className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs px-4 py-1.5">
                        Cancelar
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="border-t border-slate-100 pt-5 text-left">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1 mb-2">
              <Settings className="h-4 w-4 text-blue-600" /> Ações do Triador
            </h3>
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 text-xs leading-normal">
              <span>Esta ocorrência foi finalizada com o status <strong>"{selectedReport.status}"</strong>. Nenhuma ação adicional é requerida do triador.</span>
            </div>
          </div>
        )}

        {/* Audit Log timeline list */}
        <div className="border-t border-slate-100 pt-5 space-y-3.5">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
            <Clock className="h-4 w-4 text-blue-600" /> Histórico de Auditoria & Ações
          </h3>

          <div className="space-y-3 text-xs pl-3 border-l border-slate-200">
            {selectedReport.auditLog.map((log, index) => (
              <div key={log.id || index} className="relative space-y-0.5 pb-2">
                <div className="absolute -left-[17px] top-1.5 h-2 w-2 rounded-full bg-slate-400" />
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold">
                  <span>{log.user}</span>
                  <span>{log.timestamp}</span>
                </div>
                <p className="font-semibold text-slate-800 text-xs">{log.action}</p>
                {log.notes && (
                  <p className="text-[10px] text-slate-550 bg-slate-50 border border-slate-100 p-2 rounded mt-1 whitespace-pre-wrap">
                    Obs: {log.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 animate-in fade-in duration-300">
      
      {/* Toast Notification HUD */}
      <div className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none w-80">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={`p-3.5 rounded-lg shadow-xl text-xs font-semibold text-white pointer-events-auto flex items-start gap-2.5 transition-all duration-300 border animate-in slide-in-from-right-5 ${
              notif.type === "success" 
                ? "bg-slate-900/95 border-emerald-500/50 backdrop-blur-md text-emerald-400 shadow-emerald-500/5" 
                : notif.type === "warning" 
                ? "bg-red-600 border-red-500 shadow-red-500/10" 
                : "bg-blue-600 border-blue-500 shadow-blue-500/10"
            }`}
          >
            {notif.type === "success" && <Check className="h-4.5 w-4.5 text-emerald-400 shrink-0 mt-0.5" />}
            {notif.type === "info" && <Info className="h-4.5 w-4.5 text-blue-400 shrink-0 mt-0.5" />}
            {notif.type === "warning" && <AlertCircle className="h-4.5 w-4.5 text-white shrink-0 mt-0.5" />}
            <span className={notif.type === "success" ? "text-slate-200" : "text-white"}>{notif.message}</span>
            <button
              onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))}
              className="ml-auto text-white/70 hover:text-white shrink-0 font-bold text-sm leading-none"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="text-left">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-blue-600" /> Mapa & Triagem de Ocorrências
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Explore as demandas de zeladoria urbana da comunidade em tempo real e colabore enviando seu apoio ou interagindo nos comentários.
          </p>
        </div>
      </div>

      {/* Control Navigation & Testing Bar */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        
        {/* Toggle between Map View and List View */}
        <div className="flex items-center bg-slate-100 p-1 rounded-lg self-start">
          <button
            onClick={() => setActiveTab("map")}
            className={`px-4 py-2 rounded-md text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "map"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <MapPin className="h-3.5 w-3.5 text-blue-600" />
            <span>Visualização no Mapa</span>
          </button>
          <button
            onClick={() => setActiveTab("list")}
            className={`px-4 py-2 rounded-md text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "list"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <FileText className="h-3.5 w-3.5 text-blue-600" />
            <span>Painel de Triagem (Lista)</span>
          </button>
        </div>

        {/* Profile Test Swapper */}
        <div className="flex items-center gap-2.5">
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider select-none">Perfil de Teste:</span>
          <div className="flex items-center bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => {
                setCurrentUserRole("citizen");
                addNotification("Alterado para o perfil: Cidadão (Visitante)", "info");
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition flex items-center gap-1 ${
                currentUserRole === "citizen"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Cidadão
            </button>
            <button
              onClick={() => {
                setCurrentUserRole("authority");
                addNotification("Alterado para o perfil: Gestor Público (Moderador)", "info");
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition flex items-center gap-1 ${
                currentUserRole === "authority"
                  ? "bg-amber-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Gestor Público
            </button>
          </div>
        </div>

      </div>

      {/* Main Layout Area */}
      {activeTab === "map" ? (
        /* ================= MAP TAB VIEW ================= */
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Left 3 cols: Category filters & Sorting */}
            <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 text-left flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Filter className="h-3.5 w-3.5 text-blue-600" /> Categorias
                  </h3>
                  <button
                    onClick={() => {
                      setSelectedCategories([]);
                      addNotification("Filtros de categorias limpos.", "info");
                    }}
                    className="text-[10px] text-blue-600 hover:underline font-bold"
                  >
                    Limpar
                  </button>
                </div>

                {/* Checklist of categories (R006 - criteria 1) */}
                <div className="space-y-2.5 max-h-[30vh] overflow-y-auto pr-1">
                  {CATEGORIES.map((cat) => {
                    const isChecked = selectedCategories.includes(cat);
                    const color = getCategoryColor(cat);
                    return (
                      <div key={cat} className="flex items-center space-x-2">
                        <input
                          id={`cat-${cat}`}
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleCategory(cat)}
                          className="h-3.5 w-3.5 rounded border-slate-300 text-blue-650 focus:ring-blue-600 focus:outline-none cursor-pointer"
                        />
                        <label 
                          htmlFor={`cat-${cat}`} 
                          className="text-xs text-slate-700 cursor-pointer select-none font-medium flex items-center space-x-2"
                        >
                          <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                          <span>{cat}</span>
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sorting options (relevance ranking R008 - criteria 3) */}
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Ordenação da Listagem</p>
                <div className="grid grid-cols-2 gap-2 bg-slate-100 p-0.5 rounded-lg">
                  <button
                    onClick={() => setSortBy("recent")}
                    className={`py-1.5 rounded-md text-[10px] font-bold transition ${
                      sortBy === "recent"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Mais Recentes
                  </button>
                  <button
                    onClick={() => setSortBy("supports")}
                    className={`py-1.5 rounded-md text-[10px] font-bold transition ${
                      sortBy === "supports"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Mais Apoiadas
                  </button>
                </div>
              </div>
            </div>

            {/* Right 9 cols: Interactive Map Window */}
            <div className="lg:col-span-9 bg-slate-950 border border-slate-800 rounded-xl p-3 shadow-2xl relative min-h-[420px] flex flex-col justify-between overflow-hidden">
              
              {/* Map Controls Header overlay */}
              <div className="flex flex-wrap items-center justify-between gap-2 z-10 bg-slate-900/80 border border-white/10 backdrop-blur-md px-3 py-2 rounded-lg text-xs">
                <div className="text-left">
                  <p className="font-bold text-slate-200 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Malha Urbana - São Paulo - SP</span>
                  </p>
                  <p className="text-[9px] text-slate-400 mt-0.5">Exibindo {filteredReports.length} pins correspondentes aos filtros ativos.</p>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      setSelectedCategories([]);
                      addNotification("Todos os filtros ativos foram removidos.", "info");
                    }}
                    className="bg-white/10 hover:bg-white/20 text-white font-bold text-[10px] px-2.5 py-1 rounded transition border border-white/5"
                  >
                    Limpar Filtros
                  </button>
                </div>
              </div>

              {/* Active filters tag chips row (R006 - criteria 5) */}
              {selectedCategories.length > 0 && (
                <div className="flex flex-wrap gap-1.5 items-center z-10 mt-2 px-1">
                  {selectedCategories.map((cat) => (
                    <span 
                      key={cat} 
                      className="inline-flex items-center space-x-1 bg-white/10 border border-white/10 backdrop-blur text-white text-[9px] font-semibold px-2 py-0.5 rounded-full select-none"
                    >
                      <span>{cat}</span>
                      <button 
                        onClick={() => handleToggleCategory(cat)} 
                        className="text-white/60 hover:text-red-400 font-extrabold focus:outline-none"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Vector SVG Map Container */}
              <div className="flex-1 flex items-center justify-center my-3 relative min-h-[350px]">
                {/* No Data Blur Feedback (R006 - criteria 4) */}
                {filteredReports.length === 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm p-6 text-center z-25 transition">
                    <div className="p-3 bg-slate-800 rounded-full text-slate-400 border border-slate-700 mb-3 animate-bounce">
                      <AlertCircle className="h-6 w-6 text-amber-500" />
                    </div>
                    <h3 className="text-sm font-bold text-white">Nenhum Registro no Mapa</h3>
                    <p className="text-[10px] text-slate-400 max-w-sm mt-1 leading-normal">
                      Não há ocorrências registradas para a categoria ou combinação de filtros aplicada na área visível de cobertura.
                    </p>
                    <button
                      onClick={() => setSelectedCategories([])}
                      className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-md transition shadow-md border-none"
                    >
                      Redefinir Filtros
                    </button>
                  </div>
                )}

                {/* SVG Visual Map Element */}
                <svg viewBox="0 0 800 500" className="w-full h-auto select-none rounded-lg bg-slate-900/60 border border-slate-800 shadow-inner">
                  {/* Fine Grid Background */}
                  <g stroke="#334155" strokeWidth="0.5" opacity="0.25" strokeDasharray="3,3">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <line key={`x-${i}`} x1={(i + 1) * 100} y1="0" x2={(i + 1) * 100} y2="500" />
                    ))}
                    {Array.from({ length: 5 }).map((_, i) => (
                      <line key={`y-${i}`} x1="0" y1={(i + 1) * 100} x2="800" y2={(i + 1) * 100} />
                    ))}
                  </g>

                  {/* Rivers (Tietê & Pinheiros) */}
                  <path d="M -10,80 Q 200,105 400,75 T 810,105" fill="none" stroke="#0ea5e9" strokeWidth="8" opacity="0.15" />
                  <path d="M -10,80 Q 200,105 400,75 T 810,105" fill="none" stroke="#38bdf8" strokeWidth="3" opacity="0.35" />
                  
                  <path d="M 120,510 Q 155,310 225,190 T 315,82" fill="none" stroke="#0ea5e9" strokeWidth="6" opacity="0.15" />
                  <path d="M 120,510 Q 155,310 225,190 T 315,82" fill="none" stroke="#38bdf8" strokeWidth="2.5" opacity="0.35" />

                  {/* Rivers Text Labels */}
                  <text x="325" y="70" fill="#38bdf8" fontSize="7" opacity="0.5" fontWeight="semibold" transform="rotate(3, 325, 70)">Rio Tietê</text>
                  <text x="235" y="260" fill="#38bdf8" fontSize="7" opacity="0.5" fontWeight="semibold" transform="rotate(-65, 235, 260)">Rio Pinheiros</text>

                  {/* Main Avenues and Roads */}
                  {/* Avenida Paulista */}
                  <line x1="200" y1="300" x2="480" y2="180" stroke="#475569" strokeWidth="12" strokeLinecap="round" opacity="0.35" />
                  <line x1="200" y1="300" x2="480" y2="180" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3,3" strokeLinecap="round" opacity="0.5" />
                  <text x="340" y="233" fill="#94a3b8" fontSize="7" fontWeight="bold" opacity="0.6" transform="rotate(-23, 340, 233)">Av. Paulista</text>

                  {/* Avenida Rebouças */}
                  <line x1="200" y1="300" x2="80" y2="420" stroke="#475569" strokeWidth="10" strokeLinecap="round" opacity="0.35" />
                  <line x1="200" y1="300" x2="80" y2="420" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3,3" strokeLinecap="round" opacity="0.5" />
                  <text x="125" y="383" fill="#94a3b8" fontSize="7" fontWeight="bold" opacity="0.6" transform="rotate(-45, 125, 383)">Av. Rebouças</text>

                  {/* Av. Brigadeiro Luís Antônio */}
                  <line x1="340" y1="240" x2="440" y2="420" stroke="#475569" strokeWidth="8" strokeLinecap="round" opacity="0.25" />
                  <text x="390" y="333" fill="#94a3b8" fontSize="7" opacity="0.4" transform="rotate(61, 390, 333)">Av. Brig. Luís Antônio</text>

                  {/* Rua das Flores */}
                  <line x1="330" y1="120" x2="430" y2="160" stroke="#334155" strokeWidth="5" strokeLinecap="round" opacity="0.35" />
                  <text x="375" y="137" fill="#64748b" fontSize="6.5" opacity="0.4" transform="rotate(22, 375, 137)">Rua das Flores</text>

                  {/* Parque Ibirapuera */}
                  <path d="M 360,360 C 400,320 480,340 460,390 C 440,430 380,410 360,360 Z" fill="#065f46" stroke="#047857" strokeWidth="1" opacity="0.25" />
                  <text x="410" y="375" fill="#34d399" fontSize="8" fontWeight="bold" opacity="0.5">Parque Ibirapuera</text>

                  {/* Out of Bounds Box (RJ reports) */}
                  <rect x="650" y="380" width="140" height="110" rx="8" fill="#1e293b" stroke="#334155" strokeWidth="1" opacity="0.8" />
                  <text x="720" y="398" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="bold">Outros Municípios</text>
                  <line x1="650" y1="405" x2="790" y2="405" stroke="#334155" strokeWidth="1" />
                  <text x="720" y="480" textAnchor="middle" fill="#f87171" fontSize="8" opacity="0.8">Fora de SP (Ex: RJ)</text>

                  {/* SVG Pins Rendering */}
                  {filteredReports.map(report => {
                    if (!report.position) return null;
                    const { x, y, isOut } = projectCoords(report.position.lat, report.position.lng);
                    const isSelected = selectedReportId === report.id;
                    const color = getCategoryColor(report.category);
                    const isHighRelevance = report.supports >= 50;

                    return (
                      <g
                        key={report.id}
                        transform={`translate(${x}, ${y})`}
                        onClick={() => {
                          setSelectedReportId(report.id);
                          setActiveAction(null);
                        }}
                        className="cursor-pointer group"
                      >
                        {/* Glow selected ring */}
                        {isSelected && (
                          <circle r="16" fill="none" stroke={color} strokeWidth="2" opacity="0.75" className="animate-ping" />
                        )}
                        
                        {/* Interactive Click Radius */}
                        <circle r="18" fill="transparent" />

                        {/* Visual Pin Element */}
                        <path 
                          d="M 0,0 C -5,-5 -8,-10 -8,-15 C -8,-20 -4,-24 0,-24 C 4,-24 8,-20 8,-15 C 8,-10 5,-5 0,0 Z" 
                          fill={color} 
                          stroke={isSelected ? "#ffffff" : "rgba(255,255,255,0.7)"}
                          strokeWidth={isSelected ? 2 : 1}
                          className="transition transform group-hover:scale-120 duration-200"
                          filter={isSelected ? "drop-shadow(0 0 6px rgba(255,255,255,0.8))" : "drop-shadow(0 0 3px rgba(0,0,0,0.5))"}
                        />
                        
                        {/* Mini white dot */}
                        <circle r="2.5" fill="#ffffff" cy="-15" />

                        {/* High Relevance Flame Emblem Overlay */}
                        {isHighRelevance && (
                          <g transform="translate(0, -32)">
                            <circle r="6" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                            <text y="2" textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="extrabold">🔥</text>
                          </g>
                        )}

                        {/* Browser Pin Tooltip */}
                        <title>
                          {`[${report.protocol}] ${report.category}\nEndereço: ${report.address.split(',')[0]}\nApoios: ${report.supports}`}
                        </title>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Floating Map Legend Overlay */}
              <div className="bg-slate-900/95 border border-white/10 rounded-lg p-2.5 flex flex-wrap gap-y-1.5 gap-x-3 text-[9px] text-slate-300 justify-start select-none z-10 backdrop-blur-sm self-start">
                <span className="font-extrabold text-slate-400 uppercase tracking-wider pr-1">Legenda:</span>
                {CATEGORIES.slice(0, 7).map((cat) => (
                  <div key={cat} className="flex items-center space-x-1.5">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: getCategoryColor(cat) }} />
                    <span className="truncate max-w-[80px]">{cat.split(" / ")[0]}</span>
                  </div>
                ))}
              </div>

            </div>

          </div>

          {/* Detailed View Pane below map */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            {renderDetailsPane()}
          </div>

        </div>
      ) : (
        /* ================= LIST TAB VIEW ================= */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Active Reports list */}
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Ocorrências Ativas ({sortedReports.length})</h2>
                  <p className="text-[10px] text-slate-400 font-medium">Exibindo de acordo com os filtros selecionados.</p>
                </div>
                
                {/* Ranking sorting selectors in list mode */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="rounded border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-650 px-2 py-1 focus:ring-0 outline-none"
                >
                  <option value="recent">Mais Recentes</option>
                  <option value="supports">Mais Apoiadas</option>
                </select>
              </div>
              
              {/* Search query input */}
              <input 
                type="text" 
                placeholder="Pesquisar por categoria, endereço ou protocolo..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 text-slate-900 rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-slate-950 placeholder-slate-400"
              />

              {/* Status Filters */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1 text-[10px]">
                <span className="text-slate-400 font-medium flex items-center gap-0.5"><Filter className="h-3 w-3" /> Status:</span>
                {[
                  { label: "Todos", value: "todos" },
                  { label: "Em Análise", value: "em análise" },
                  { label: "Em Andamento", value: "em andamento" },
                  { label: "Resolvidos", value: "resolvida" },
                  { label: "Rejeitados", value: "rejeitada" },
                  { label: "Agrupados", value: "agrupada" },
                  { label: "Info Solicitada", value: "info requerida" }
                ].map((btn) => (
                  <button
                    key={btn.value}
                    onClick={() => setStatusFilter(btn.value)}
                    className={`px-2.5 py-0.5 rounded-full border transition font-semibold ${
                      statusFilter === btn.value
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            {/* List entries */}
            <div className="divide-y divide-slate-100 max-h-[60vh] overflow-y-auto pr-1">
              {sortedReports.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs space-y-1">
                  <p className="font-bold">Nenhum registro localizado</p>
                  <p className="text-[10px] text-slate-400">Tente ajustar a busca ou os botões de status acima.</p>
                </div>
              ) : (
                sortedReports.map((report) => {
                  const isSelected = selectedReportId === report.id;
                  const hasDuplicity = checkDuplicity(report);
                  const isHighRelevance = report.supports >= 50;

                  return (
                    <div
                      key={report.id}
                      onClick={() => {
                        setSelectedReportId(report.id);
                        setActiveAction(null);
                      }}
                      className={`py-3.5 px-3 rounded-lg cursor-pointer transition text-left flex items-start justify-between gap-3 ${
                        isSelected 
                          ? "bg-slate-50 border border-slate-200 shadow-sm" 
                          : "hover:bg-slate-50/50"
                      }`}
                    >
                      <div className="space-y-1 truncate">
                        <div className="flex items-center space-x-1.5 flex-wrap gap-y-0.5">
                          <span className="font-semibold text-xs text-slate-900">{report.category}</span>
                          {hasDuplicity && (
                            <span 
                              className="bg-amber-100 text-amber-800 text-[7px] font-extrabold px-1 py-0.2 rounded border border-amber-250 animate-pulse"
                              title="Ocorrência similar detectada próxima a esta"
                            >
                              DUPLICADA?
                            </span>
                          )}
                          {isHighRelevance && (
                            <span 
                              className="bg-red-100 text-red-800 text-[7px] font-extrabold px-1 py-0.2 rounded border border-red-200"
                              title="Grande volume de apoios públicos"
                            >
                              🔥 EM ALTA
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 truncate flex items-center gap-0.5">
                          <MapPin className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate">{report.address}</span>
                        </p>
                        <p className="text-[9px] text-slate-400 font-mono font-bold tracking-wider">{report.protocol}</p>
                      </div>

                      <div className="flex flex-col items-end space-y-1.5 flex-shrink-0">
                        <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getStatusStyle(report.status)}`}>
                          {report.status}
                        </span>
                        <div className="flex items-center space-x-1 text-[9px] text-slate-450 font-semibold bg-slate-50 border border-slate-200 px-1.5 py-0.2 rounded">
                          <ThumbsUp className="h-2.5 w-2.5 text-blue-500" />
                          <span>{report.supports}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Right Column: Occurrence Details Pane (Spans 7/12) */}
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            {renderDetailsPane()}
          </section>

        </div>
      )}

      {/* Media Zoom Lightbox Modal */}
      {isZoomed && selectedReport?.imageUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="max-w-4xl w-full bg-transparent relative flex flex-col items-center justify-center animate-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button
              onClick={() => setIsZoomed(false)}
              className="absolute -top-10 right-0 text-white hover:text-slate-200 p-2 focus:outline-none"
              title="Fechar Visualização"
            >
              <X className="h-6 w-6" />
            </button>
            <img 
              src={selectedReport.imageUrl} 
              alt="Evidência em tamanho real" 
              className="max-h-[80vh] max-w-full object-contain rounded-lg border border-white/10 shadow-2xl"
            />
            <div className="mt-4 text-center text-white text-xs bg-slate-900/60 border border-white/10 px-4 py-2 rounded-full">
              <span>Zoom Real - Capture EXIF: {selectedReport.metadata?.captureDate || selectedReport.date}</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
