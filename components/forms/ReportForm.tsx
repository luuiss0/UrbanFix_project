// components/forms/ReportForm.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Checkbox } from "../ui/checkbox";
import { compressImage } from "@/lib/image";
import {
  UploadCloud,
  MapPin,
  Check,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  FileText,
  AlertTriangle,
  Sparkles
} from "lucide-react";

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
  bairro: string;
  resolutionImageUrl?: string;
  user?: string;

  // R003 metadata check properties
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

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

export function ReportForm() {
  const [category, setCategory] = useState("");
  const [address, setAddress] = useState("");
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);

  // Evidence File Upload States
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionInfo, setCompressionInfo] = useState<{
    originalSize: string;
    compressedSize: string;
    reduction: number;
    originalResolution?: string;
    compressedResolution?: string;
  } | null>(null);

  const [description, setDescription] = useState("");
  const [urgency, setUrgency] = useState<"Baixa" | "Média" | "Alta" | "">("");
  const [isAnonymous, setIsAnonymous] = useState(true); // Anonymous by default for privacy

  // Submission Control States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [protocol, setProtocol] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up file preview URL on unmount
  useEffect(() => {
    return () => {
      if (filePreview && filePreview.startsWith("blob:")) URL.revokeObjectURL(filePreview);
    };
  }, [filePreview]);

  // Request Current Location
  const handleGeolocate = () => {
    if (!navigator.geolocation) {
      setError("Geolocalização não é suportada por este navegador.");
      return;
    }
    setGpsLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsLoading(false);
        if (!address) {
          setAddress(`Coordenadas obtidas (Lat: ${pos.coords.latitude.toFixed(5)}, Lng: ${pos.coords.longitude.toFixed(5)})`);
        }
      },
      () => {
        setError("Não foi possível obter sua localização atual. Insira o endereço manualmente.");
        setGpsLoading(false);
      },
      { timeout: 10000 }
    );
  };

  // Handle File Input selection and auto-compress images
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setError(null);

      // Limit 15 MB pre-compression
      if (selected.size > 15 * 1024 * 1024) {
        setError("O arquivo original é muito grande. O limite máximo permitido para upload é de 15 MB.");
        return;
      }

      // Check format
      const validTypes = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/quicktime"];
      if (!validTypes.includes(selected.type)) {
        setError("Formato inválido. Apenas imagens (JPEG, PNG, WEBP) ou vídeos (MP4, MOV) são permitidos.");
        return;
      }

      setIsCompressing(true);

      try {
        if (selected.type.startsWith("image/")) {
          // Perform HTML5 Canvas client-side compression
          const result = await compressImage(selected, 1200, 1200, 0.75);

          setFile(result.file);

          // Convert compressed file to base64 for preview and persistence
          const base64 = await fileToBase64(result.file);
          setFilePreview(base64);

          setCompressionInfo({
            originalSize: (result.originalSize / (1024 * 1024)).toFixed(2) + " MB",
            compressedSize: (result.compressedSize / 1024).toFixed(1) + " KB",
            reduction: result.reductionPercent,
            originalResolution: `${result.originalWidth}x${result.originalHeight}`,
            compressedResolution: `${result.compressedWidth}x${result.compressedHeight}`
          });
        } else {
          // Videos are not compressed on the client side
          setFile(selected);
          const base64 = await fileToBase64(selected);
          setFilePreview(base64);
          setCompressionInfo(null);
        }
      } catch (err) {
        console.error("Erro na compressão", err);
        // Fallback to original file
        setFile(selected);
        const base64 = await fileToBase64(selected);
        setFilePreview(base64);
        setCompressionInfo(null);
      } finally {
        setIsCompressing(false);
      }
    }
  };

  const removeFile = () => {
    setFile(null);
    setCompressionInfo(null);
    if (filePreview) {
      URL.revokeObjectURL(filePreview);
      setFilePreview(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const generateProtocol = () => {
    const today = new Date();
    const dateStr = today.getFullYear() + String(today.getMonth() + 1).padStart(2, '0') + String(today.getDate()).padStart(2, '0');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `URB-${dateStr}-${randomSuffix}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Form validations
    if (!category) {
      setError("Por favor, selecione uma categoria de ocorrência.");
      return;
    }
    if (!address.trim() && !position) {
      setError("Por favor, informe o endereço da ocorrência ou utilize a localização atual.");
      return;
    }
    if (!description.trim()) {
      setError("Por favor, insira uma descrição detalhada do problema.");
      return;
    }
    if (!urgency) {
      setError("Por favor, indique a percepção do nível de urgência.");
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate api latency

    const newProtocol = generateProtocol();

    // Generate fallback coordinate in SP if GPS was not used
    const finalPosition = position || {
      lat: -23.55052 + (Math.random() - 0.5) * 0.05,
      lng: -46.633308 + (Math.random() - 0.5) * 0.05,
    };

    // Helper to guess neighborhood from address
    const extractBairro = (addr: string) => {
      if (!addr) return "Pinheiros";
      const parts = addr.split("-");
      if (parts.length >= 2) {
        const subParts = parts[1].split(",");
        if (subParts.length >= 1) {
          const guessed = subParts[0].trim();
          if (guessed && guessed.length > 2 && guessed !== "São Paulo") {
            return guessed;
          }
        }
      }
      const lower = addr.toLowerCase();
      if (lower.includes("paulista")) return "Bela Vista";
      if (lower.includes("flores")) return "Bairro Novo";
      if (lower.includes("rebouças")) return "Pinheiros";
      if (lower.includes("atlântica")) return "Copacabana";
      
      const neighborhoods = ["Pinheiros", "Bela Vista", "Bairro Novo", "Centro", "Itaim Bibi", "Vila Mariana", "Butantã"];
      return neighborhoods[Math.floor(Math.random() * neighborhoods.length)];
    };

    const creatorName = isAnonymous ? "Cidadão Anônimo" : (typeof window !== "undefined" ? JSON.parse(localStorage.getItem("urbanfix_user_profile") || "{}").name || "Luís Silva" : "Luís Silva");

    // R003 metadata check fields
    const reportData: ReportRecord = {
      id: String(Date.now()),
      category,
      address,
      position: finalPosition,
      description,
      urgency,
      isAnonymous,
      protocol: newProtocol,
      status: "Em análise",
      supports: 0,
      supported: false,
      date: "Hoje, " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      imageUrl: filePreview || undefined,
      comments: [],
      followers: [],
      assignedTech: "",
      bairro: extractBairro(address),
      resolutionImageUrl: "",
      user: creatorName,

      // Save sizing details
      originalSizeText: compressionInfo?.originalSize || (file ? (file.size / (1024 * 1024)).toFixed(2) + " MB" : undefined),
      compressedSizeText: compressionInfo?.compressedSize || (file ? (file.size / 1024).toFixed(1) + " KB" : undefined),
      reductionText: compressionInfo ? `${compressionInfo.reduction}%` : undefined,

      // Save capture EXIF mockup metadata for the triage panel
      metadata: file ? {
        captureDate: new Date(file.lastModified).toLocaleString("pt-BR"),
        fileType: file.type,
        resolution: compressionInfo?.originalResolution
          ? `${compressionInfo.originalResolution} ➔ ${compressionInfo.compressedResolution}`
          : "1920 x 1080",
        device: navigator.userAgent.includes("Android") 
          ? "Samsung Galaxy S22 (Android Camera)" 
          : navigator.userAgent.includes("iPhone") 
          ? "iPhone 13 Pro (iOS Camera)" 
          : "Câmera Mobile (EXIF Simulado)"
      } : undefined,

      // Audit Log initialization
      auditLog: [
        {
          id: "1",
          action: "Ocorrência criada e enviada",
          user: creatorName,
          timestamp: new Date().toLocaleString("pt-BR")
        }
      ]
    };

    try {
      const existing = localStorage.getItem("urbanfix_reports");
      const currentReports = existing ? JSON.parse(existing) : [];
      localStorage.setItem("urbanfix_reports", JSON.stringify([reportData, ...currentReports]));
    } catch (err) {
      console.error("Erro ao salvar relatório", err);
    }

    setProtocol(newProtocol);
    setIsSubmitting(false);
  };

  const handleCopyToClipboard = () => {
    if (protocol) {
      navigator.clipboard.writeText(protocol);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const resetForm = () => {
    setCategory("");
    setAddress("");
    setPosition(null);
    setFile(null);
    setFilePreview(null);
    setCompressionInfo(null);
    setDescription("");
    setUrgency("");
    setIsAnonymous(true);
    setProtocol(null);
    setError(null);
  };

  // Protocol Ticket Success Screen
  if (protocol) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm max-w-lg mx-auto p-6 space-y-6 text-center animate-in fade-in zoom-in-95 duration-300">
        <div className="flex justify-center">
          <div className="bg-emerald-50 p-3 rounded-full border border-emerald-100">
            <Check className="h-10 w-10 text-emerald-500" />
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Ocorrência Registrada!</h2>
          <p className="text-slate-500 text-sm mt-1">Sua denúncia foi enviada com sucesso ao banco de dados.</p>
        </div>

        {/* Ticket Protocol component */}
        <div className="border border-dashed border-slate-300 bg-slate-50 rounded-xl p-5 relative overflow-hidden">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-6 bg-white border-r border-slate-300 rounded-r-full -ml-px" />
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-6 bg-white border-l border-slate-300 rounded-l-full -mr-px" />

          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Número de Protocolo</p>
          <div className="flex items-center justify-center space-x-2">
            <span className="text-xl font-mono font-bold text-slate-800 tracking-wide">{protocol}</span>
            <button
              onClick={handleCopyToClipboard}
              className="text-slate-400 hover:text-blue-600 p-1 hover:bg-slate-200/50 rounded transition"
              title="Copiar Protocolo"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600 animate-in fade-in" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
          {copied && <p className="text-[10px] text-emerald-600 font-semibold mt-1 animate-pulse">Copiado para a área de transferência!</p>}
        </div>

        <div className="bg-slate-50 border border-slate-100 rounded-lg p-4 text-left space-y-2.5 text-xs text-slate-600">
          <div className="flex justify-between">
            <span className="font-medium text-slate-400">Categoria:</span>
            <span className="font-semibold text-slate-800">{category}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-slate-400">Urgência Indicada:</span>
            <span className="font-semibold text-slate-800">{urgency}</span>
          </div>
          {compressionInfo && (
            <div className="flex justify-between text-blue-600">
              <span className="font-medium">Otimização de Imagem:</span>
              <span className="font-semibold">Reduzida em {compressionInfo.reduction}%</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="font-medium text-slate-400">Privacidade:</span>
            <span className="font-semibold text-slate-800">{isAnonymous ? "Anônimo no Mapa" : "Público"}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link href="/" className="flex-1">
            <Button className="w-full bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 py-2">
              Voltar ao Painel
            </Button>
          </Link>
          <Button
            onClick={resetForm}
            className="flex-1 bg-slate-900 hover:bg-slate-800 text-white border-none py-2"
          >
            Fazer Novo Relato
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm max-w-lg mx-auto p-6 space-y-6 text-slate-900">

      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">Denunciar Ocorrência Urbana</h2>
        <p className="text-xs text-slate-500 mt-1">Preencha o formulário abaixo para enviar relatórios estruturais de sua vizinhança.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3 text-red-800 text-xs">
          <AlertTriangle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Category Select */}
        <div className="space-y-1.5">
          <Label htmlFor="category" className="text-slate-700 font-semibold text-xs">Categoria do Problema *</Label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-md border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-950 focus:border-transparent transition"
            required
          >
            <option value="" disabled>Selecione a categoria correspondente</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Location & GPS */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <Label htmlFor="address" className="text-slate-700 font-semibold text-xs">Endereço da Ocorrência *</Label>
            <button
              type="button"
              onClick={handleGeolocate}
              disabled={gpsLoading}
              className="text-[10px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 focus:outline-none disabled:opacity-50"
            >
              {gpsLoading ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>Obtendo GPS...</span>
                </>
              ) : (
                <>
                  <MapPin className="h-3 w-3" />
                  <span>Usar Localização GPS</span>
                </>
              )}
            </button>
          </div>
          <Input
            id="address"
            type="text"
            placeholder="Ex: Av. Paulista, 1000 - Bela Vista, São Paulo - SP"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:ring-slate-900"
          />
          {position && (
            <div className="bg-emerald-50 border border-emerald-100 rounded-md p-2 flex items-center space-x-2 text-[10px] text-emerald-800">
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>Coordenadas salvas com precisão (Lat: {position.lat.toFixed(5)}, Lng: {position.lng.toFixed(5)})</span>
            </div>
          )}
        </div>

        {/* Evidence File Upload (with Compression indicator) */}
        <div className="space-y-1.5">
          <Label className="text-slate-700 font-semibold text-xs">Anexar Evidência Visual (Foto ou Vídeo)</Label>

          {isCompressing ? (
            <div className="border border-slate-200 rounded-lg p-6 flex flex-col items-center justify-center space-y-2 bg-slate-50/50">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
              <p className="text-xs font-semibold text-slate-700">Otimizando e redimensionando foto no navegador...</p>
              <p className="text-[10px] text-slate-400">Poupa largura de banda e armazena com mais agilidade</p>
            </div>
          ) : file ? (
            /* Selected File Info Card */
            <div className="border border-slate-200 rounded-lg p-3 flex flex-col space-y-2 bg-slate-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 truncate">
                  {filePreview ? (
                    <img
                      src={filePreview}
                      alt="Preview"
                      className="h-10 w-10 object-cover rounded-md border border-slate-200 flex-shrink-0"
                    />
                  ) : (
                    <div className="h-10 w-10 bg-blue-50 border border-blue-100 rounded-md flex items-center justify-center text-blue-600 flex-shrink-0">
                      <FileText className="h-5 w-5" />
                    </div>
                  )}
                  <div className="truncate text-left">
                    <p className="text-xs font-semibold text-slate-800 truncate">{file.name}</p>
                    {compressionInfo ? (
                      <p className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                        <span>Original: {compressionInfo.originalSize}</span>
                        <span className="text-slate-300">|</span>
                        <span className="text-emerald-600 font-bold">Otimizada: {compressionInfo.compressedSize}</span>
                      </p>
                    ) : (
                      <p className="text-[10px] text-slate-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeFile}
                  className="text-slate-400 hover:text-red-500 p-1.5 rounded-full hover:bg-slate-250 transition"
                  title="Remover Evidência"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {/* Compression feedback badge */}
              {compressionInfo && (
                <div className="bg-blue-50 border border-blue-100 rounded p-1.5 flex items-center justify-between text-[10px] text-blue-800">
                  <span className="flex items-center gap-1 font-semibold">
                    <Sparkles className="h-3 w-3 text-blue-600" />
                    Compressão Automática Ativa
                  </span>
                  <span className="font-bold bg-blue-600 text-white rounded px-1.5 py-0.5">
                    Redução de {compressionInfo.reduction}%
                  </span>
                </div>
              )}
            </div>
          ) : (
            /* Upload Drop Area placeholder */
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 hover:border-slate-350 bg-slate-50/50 hover:bg-slate-50 rounded-xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center space-y-1"
            >
              <UploadCloud className="h-8 w-8 text-slate-400 mb-1" />
              <p className="text-xs font-bold text-slate-700">Clique para enviar imagem/vídeo</p>
              <p className="text-[10px] text-slate-400">Fotos automizadas antes de enviar (PNG, JPG, WEBP, MP4, MOV)</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          )}
        </div>

        {/* Detailed Description */}
        <div className="space-y-1.5">
          <Label htmlFor="description" className="text-slate-700 font-semibold text-xs">Descrição Detalhada *</Label>
          <textarea
            id="description"
            rows={3}
            placeholder="Descreva detalhadamente a situação do local para auxiliar a equipe técnica (Ex: lâmpada queimada há 3 dias no poste nº 12, gerando insegurança)."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950 focus:border-transparent transition"
            required
          />
        </div>

        {/* Urgency selection cards */}
        <div className="space-y-1.5">
          <Label className="text-slate-700 font-semibold text-xs">Percepção de Impacto / Urgência *</Label>
          <div className="grid grid-cols-3 gap-3">
            {(["Baixa", "Média", "Alta"] as const).map((level) => {
              const borderColors = {
                Baixa: "hover:border-emerald-350 hover:bg-emerald-50/20 active:bg-emerald-50",
                Média: "hover:border-amber-350 hover:bg-amber-50/20 active:bg-amber-50",
                Alta: "hover:border-red-350 hover:bg-red-50/20 active:bg-red-50"
              };
              const activeStyles = {
                Baixa: "border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold",
                Média: "border-amber-500 bg-amber-50 text-amber-800 font-semibold",
                Alta: "border-red-500 bg-red-50 text-red-800 font-semibold"
              };
              const isSelected = urgency === level;

              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setUrgency(level)}
                  className={`border rounded-lg py-2.5 text-xs text-slate-600 transition flex flex-col items-center justify-center gap-1 ${isSelected ? activeStyles[level] : `border-slate-200 ${borderColors[level]}`
                    }`}
                >
                  <span>{level}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Privacy Anonymity Feedback (Sigilo & LGPD) */}
        <div className="bg-slate-50 border border-slate-100 rounded-lg p-3.5 space-y-2">
          <div className="flex items-start space-x-2">
            <Checkbox
              id="anonymity"
              checked={isAnonymous}
              onCheckedChange={(checked) => setIsAnonymous(checked)}
            />
            <div className="space-y-0.5 cursor-pointer select-none">
              <label htmlFor="anonymity" className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                {isAnonymous ? <EyeOff className="h-3.5 w-3.5 text-slate-500" /> : <Eye className="h-3.5 w-3.5 text-blue-600" />}
                <span>Desejo manter meu relato Anônimo no Mapa Público</span>
              </label>
              <p className="text-[10px] text-slate-500 leading-normal">
                {isAnonymous
                  ? "Ativado: Seu nome não será visível para outros cidadãos. Apenas a equipe técnica de manutenção do poder público saberá sua identidade."
                  : "Desativado: Seu nome completo será exibido ao lado do relato para a comunidade local apoiar."}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200/60 pt-2 flex items-start space-x-1.5 text-[9px] text-slate-400 leading-normal">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
            <span>Nota LGPD: Seus dados cadastrais como CPF e E-mail permanecem sempre protegidos e nunca serão exibidos publicamente, independentemente da escolha de anonimato.</span>
          </div>
        </div>

        {/* Submit */}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 border-none flex items-center justify-center space-x-2 rounded-md"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span>Enviando Ocorrência...</span>
            </>
          ) : (
            <span>Enviar Denúncia</span>
          )}
        </Button>

      </form>
    </div>
  );
}
