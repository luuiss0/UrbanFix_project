// app/medicamentos/page.tsx
"use client";

import { useState, useEffect } from "react";
import { 
  Pill, 
  MapPin, 
  Search, 
  AlertCircle, 
  Check, 
  FileText, 
  Clock, 
  Sparkles, 
  Info, 
  Building2,
  Navigation,
  CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface MedicineStock {
  activeIngredient: string;
  commercialName: string;
  status: "green" | "yellow" | "red";
  lastUpdatedHours: number;
}

interface Pharmacy {
  id: string;
  name: string;
  address: string;
  position: { lat: number; lng: number };
  medicines: MedicineStock[];
  requirements: string[];
}

const PHARMACIES_SEED: Pharmacy[] = [
  {
    id: "ph1",
    name: "UBS Pinheiros - Dr. Marco Aurélio Pegas",
    address: "Av. Brigadeiro Faria Lima, 850 - Pinheiros, São Paulo - SP",
    position: { lat: -23.5658, lng: -46.6870 },
    requirements: [
      "Receita médica do SUS datada em até 180 dias",
      "Documento oficial de identificação com foto (RG ou CNH)",
      "Cartão Nacional de Saúde (Cartão SUS) atualizado"
    ],
    medicines: [
      { activeIngredient: "Dipirona Monoidratada", commercialName: "Novalgina", status: "green", lastUpdatedHours: 2 },
      { activeIngredient: "Amoxicilina", commercialName: "Amoxil", status: "yellow", lastUpdatedHours: 4 },
      { activeIngredient: "Metformina Cloridrato", commercialName: "Glifage", status: "red", lastUpdatedHours: 1 },
      { activeIngredient: "Losartana Potássica", commercialName: "Aradois", status: "green", lastUpdatedHours: 6 },
      { activeIngredient: "Ibuprofeno", commercialName: "Alivium", status: "green", lastUpdatedHours: 3 }
    ]
  },
  {
    id: "ph2",
    name: "UBS Cerqueira César",
    address: "Rua Jardim Ivone, 150 - Cerqueira César, São Paulo - SP",
    position: { lat: -23.5613, lng: -46.6620 },
    requirements: [
      "Receita médica válida (SUS ou rede privada conveniada)",
      "Documento oficial de identidade original",
      "Comprovante de residência atualizado no município de SP"
    ],
    medicines: [
      { activeIngredient: "Dipirona Monoidratada", commercialName: "Novalgina", status: "green", lastUpdatedHours: 1 },
      { activeIngredient: "Amoxicilina", commercialName: "Amoxil", status: "green", lastUpdatedHours: 3 },
      { activeIngredient: "Metformina Cloridrato", commercialName: "Glifage", status: "green", lastUpdatedHours: 5 },
      { activeIngredient: "Losartana Potássica", commercialName: "Aradois", status: "yellow", lastUpdatedHours: 2 },
      { activeIngredient: "Ibuprofeno", commercialName: "Alivium", status: "red", lastUpdatedHours: 7 }
    ]
  },
  {
    id: "ph3",
    name: "UBS Butantã",
    address: "Rua Dr. Renato Paes de Barros, 450 - Butantã, São Paulo - SP",
    position: { lat: -23.5721, lng: -46.7120 },
    requirements: [
      "Receita médica original datada e assinada",
      "Documento de identidade oficial com foto do paciente",
      "Cartão do SUS vinculado à subprefeitura correspondente"
    ],
    medicines: [
      { activeIngredient: "Dipirona Monoidratada", commercialName: "Novalgina", status: "yellow", lastUpdatedHours: 5 },
      { activeIngredient: "Amoxicilina", commercialName: "Amoxil", status: "red", lastUpdatedHours: 2 },
      { activeIngredient: "Metformina Cloridrato", commercialName: "Glifage", status: "green", lastUpdatedHours: 6 },
      { activeIngredient: "Losartana Potássica", commercialName: "Aradois", status: "red", lastUpdatedHours: 1 },
      { activeIngredient: "Ibuprofeno", commercialName: "Alivium", status: "green", lastUpdatedHours: 4 }
    ]
  },
  {
    id: "ph4",
    name: "AMA/UBS Integrada Vila Mariana",
    address: "Rua dos Otonis, 850 - Vila Mariana, São Paulo - SP",
    position: { lat: -23.5930, lng: -46.6430 },
    requirements: [
      "Receita médica do SUS emitida a menos de 6 meses",
      "RG ou outro documento oficial com foto do beneficiário",
      "Cadastro ativo na Unidade Básica de Saúde local"
    ],
    medicines: [
      { activeIngredient: "Dipirona Monoidratada", commercialName: "Novalgina", status: "green", lastUpdatedHours: 3 },
      { activeIngredient: "Amoxicilina", commercialName: "Amoxil", status: "green", lastUpdatedHours: 1 },
      { activeIngredient: "Metformina Cloridrato", commercialName: "Glifage", status: "yellow", lastUpdatedHours: 4 },
      { activeIngredient: "Losartana Potássica", commercialName: "Aradois", status: "green", lastUpdatedHours: 8 },
      { activeIngredient: "Ibuprofeno", commercialName: "Alivium", status: "yellow", lastUpdatedHours: 2 }
    ]
  },
  {
    id: "ph5",
    name: "CS Escola Samuel Barnsley Pessoa (Butantã)",
    address: "Av. Vital Brasil, 1490 - Butantã, São Paulo - SP",
    position: { lat: -23.5710, lng: -46.7085 },
    requirements: [
      "Receita legível em duas vias (original e cópia)",
      "Documento de identificação com foto do paciente e do representante (se houver)",
      "Cartão do SUS ou registro hospitalar local"
    ],
    medicines: [
      { activeIngredient: "Dipirona Monoidratada", commercialName: "Novalgina", status: "red", lastUpdatedHours: 12 },
      { activeIngredient: "Amoxicilina", commercialName: "Amoxil", status: "green", lastUpdatedHours: 3 },
      { activeIngredient: "Metformina Cloridrato", commercialName: "Glifage", status: "green", lastUpdatedHours: 4 },
      { activeIngredient: "Losartana Potássica", commercialName: "Aradois", status: "green", lastUpdatedHours: 2 },
      { activeIngredient: "Ibuprofeno", commercialName: "Alivium", status: "green", lastUpdatedHours: 1 }
    ]
  }
];

function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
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

export default function MedicamentosPage() {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>(PHARMACIES_SEED);
  const [selectedPharmacyId, setSelectedPharmacyId] = useState<string>("ph1");
  const [searchQuery, setSearchQuery] = useState<string>("Losartana Potássica");
  const [interestAlert, setInterestAlert] = useState<string | null>(null);

  // SVG coordinates projection
  const projectCoords = (lat: number, lng: number) => {
    const minLat = -23.65;
    const maxLat = -23.50;
    const minLng = -46.75;
    const maxLng = -46.55;

    const x = ((lng - minLng) / (maxLng - minLng)) * 800;
    const y = 500 - ((lat - minLat) / (maxLat - minLat)) * 500;
    return { x, y };
  };

  const selectedPharmacy = pharmacies.find(p => p.id === selectedPharmacyId) || pharmacies[0];

  // Helper to find the stock level of the searched medicine at a given pharmacy
  const getStockForSearch = (pharmacy: Pharmacy) => {
    if (!searchQuery.trim()) return null;
    return pharmacy.medicines.find(
      m => 
        m.activeIngredient.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.commercialName.toLowerCase().includes(searchQuery.toLowerCase())
    ) || null;
  };

  // Find nearby alternatives with green stock
  const findNearbyAlternative = (currentPharmacy: Pharmacy) => {
    const currentStock = getStockForSearch(currentPharmacy);
    // Only suggest if the medicine is out of stock (red) or low stock (yellow)
    if (!currentStock || currentStock.status === "green") return null;

    // Find all other pharmacies that have this medicine in "green" status
    const alternatives = pharmacies
      .filter(p => p.id !== currentPharmacy.id)
      .map(p => {
        const stock = getStockForSearch(p);
        const distance = getDistanceInMeters(
          currentPharmacy.position.lat,
          currentPharmacy.position.lng,
          p.position.lat,
          p.position.lng
        );
        return { pharmacy: p, stock, distance };
      })
      .filter(item => item.stock && item.stock.status === "green");

    // Sort by distance ascending
    alternatives.sort((a, b) => a.distance - b.distance);

    return alternatives.length > 0 ? alternatives[0] : null;
  };

  const alternative = findNearbyAlternative(selectedPharmacy);

  const handleInterestClick = () => {
    const stock = getStockForSearch(selectedPharmacy);
    const medName = stock ? stock.activeIngredient : searchQuery;
    
    setInterestAlert(`Seu interesse no medicamento "${medName}" na unidade "${selectedPharmacy.name}" foi registrado! Esta ação não garante a reserva física do remédio, mas envia um alerta ao posto de saúde para sinalizar a demanda e planejar a reposição.`);
    
    setTimeout(() => {
      setInterestAlert(null);
    }, 8000);
  };

  const getStockColor = (status: "green" | "yellow" | "red") => {
    switch (status) {
      case "green": return "bg-emerald-500";
      case "yellow": return "bg-amber-500";
      case "red": return "bg-red-500";
    }
  };

  const getStockBadgeStyle = (status: "green" | "yellow" | "red") => {
    switch (status) {
      case "green": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "yellow": return "bg-amber-50 text-amber-700 border-amber-250";
      case "red": return "bg-red-50 text-red-700 border-red-200";
    }
  };

  const getStockLabel = (status: "green" | "yellow" | "red") => {
    switch (status) {
      case "green": return "Em estoque (Disponível)";
      case "yellow": return "Estoque Baixo";
      case "red": return "Indisponível (Em falta)";
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 animate-in fade-in duration-300">
      
      {/* Alert Overlay */}
      {interestAlert && (
        <div className="fixed bottom-4 right-4 z-50 p-4 rounded-lg bg-slate-900 border border-emerald-500/30 text-white text-xs font-semibold shadow-xl flex items-start gap-2.5 max-w-md animate-in slide-in-from-bottom-5 pointer-events-auto">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="text-left space-y-1">
            <p className="font-extrabold text-emerald-400">Interesse Registrado com Sucesso!</p>
            <p className="text-slate-300 font-medium leading-relaxed">{interestAlert}</p>
          </div>
          <button 
            onClick={() => setInterestAlert(null)}
            className="text-white/60 hover:text-white shrink-0 font-bold ml-auto"
          >
            ×
          </button>
        </div>
      )}

      {/* Page Info Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="text-left">
          <h1 className="text-xl font-bold text-slate-950 flex items-center gap-2">
            <Pill className="h-5 w-5 text-blue-600 animate-pulse" /> Localizar Medicamentos da Farmácia Popular
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Consulte a disponibilidade de medicamentos de uso contínuo nos postos públicos da cidade em tempo real.
          </p>
        </div>
      </section>

      {/* Search Input Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
        <div className="flex-1 flex items-center space-x-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-400">
          <Search className="h-4.5 w-4.5 text-blue-500" />
          <input 
            type="text" 
            placeholder="Digite o princípio ativo ou o nome comercial (Ex: Losartana, Dipirona, Novalgina...)" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none text-xs text-slate-700 outline-none w-full placeholder-slate-400 p-0 focus:ring-0 focus:outline-none"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")} 
              className="text-[10px] text-slate-400 hover:text-slate-700 font-bold"
            >
              Limpar
            </button>
          )}
        </div>
      </section>

      {/* Main Grid: Left = List & Details, Right = Interactive SVG Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column (5/12) - Pharmacy List */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Pharmacy search results */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 flex-1">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider text-left">Postos de Saúde de Cobertura</h2>
            
            <div className="divide-y divide-slate-100 max-h-[45vh] overflow-y-auto pr-1">
              {pharmacies.map(pharmacy => {
                const stock = getStockForSearch(pharmacy);
                const isSelected = selectedPharmacyId === pharmacy.id;

                return (
                  <div
                    key={pharmacy.id}
                    onClick={() => setSelectedPharmacyId(pharmacy.id)}
                    className={`py-3 px-2 rounded-lg cursor-pointer transition text-left space-y-1.5 border ${
                      isSelected 
                        ? "bg-blue-50/50 border-blue-200 shadow-sm" 
                        : "border-transparent hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <p className="font-bold text-xs text-slate-900 truncate">{pharmacy.name}</p>
                      {stock ? (
                        <span className={`text-[8.5px] font-extrabold px-1.5 py-0.2 rounded border uppercase tracking-wider shrink-0 ${getStockBadgeStyle(stock.status)}`}>
                          {stock.status === "green" ? "Disponível" : stock.status === "yellow" ? "Baixo" : "Falta"}
                        </span>
                      ) : (
                        <span className="text-[8.5px] font-bold px-1.5 py-0.2 rounded border uppercase tracking-wider bg-slate-50 text-slate-400 border-slate-200 shrink-0">
                          N/A
                        </span>
                      )}
                    </div>
                    
                    <p className="text-[10px] text-slate-450 flex items-center gap-0.5 truncate">
                      <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                      <span className="truncate">{pharmacy.address.split(" - ")[0]}</span>
                    </p>

                    {stock && (
                      <div className="flex justify-between items-center text-[9px] text-slate-400 pt-0.5">
                        <span className="font-semibold text-slate-500">Medicamento: {stock.activeIngredient}</span>
                        <span className="flex items-center gap-0.5"><Clock className="h-2.5 w-2.5" /> há {stock.lastUpdatedHours}h</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </section>

        {/* Right Column (7/12) - Map Widget */}
        <section className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-3 shadow-2xl relative min-h-[400px] flex flex-col justify-between overflow-hidden">
          
          {/* Map info bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 z-15 bg-slate-900/80 border border-white/10 backdrop-blur-md px-3 py-2 rounded-lg text-xs">
            <div className="text-left">
              <p className="font-bold text-slate-200 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Mapeamento de Estoques Municipais - São Paulo</span>
              </p>
              {searchQuery ? (
                <p className="text-[9px] text-slate-400 mt-0.5">Pins coloridos pelo estoque de: <strong>{searchQuery}</strong></p>
              ) : (
                <p className="text-[9px] text-slate-400 mt-0.5">Pesquise por um medicamento para colorir os postos.</p>
              )}
            </div>
          </div>

          {/* SVG Map Container */}
          <div className="flex-1 flex items-center justify-center my-3 relative min-h-[300px]">
            <svg viewBox="0 0 800 500" className="w-full h-auto select-none rounded-lg bg-slate-900/50 border border-slate-850 shadow-inner">
              {/* Grid Background */}
              <g stroke="#334155" strokeWidth="0.5" opacity="0.2" strokeDasharray="3,3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <line key={`x-${i}`} x1={(i + 1) * 100} y1="0" x2={(i + 1) * 100} y2="500" />
                ))}
                {Array.from({ length: 5 }).map((_, i) => (
                  <line key={`y-${i}`} x1="0" y1={(i + 1) * 100} x2="800" y2={(i + 1) * 100} />
                ))}
              </g>

              {/* Rivers */}
              <path d="M -10,80 Q 200,105 400,75 T 810,105" fill="none" stroke="#0ea5e9" strokeWidth="6" opacity="0.1" />
              <path d="M 120,510 Q 155,310 225,190 T 315,82" fill="none" stroke="#0ea5e9" strokeWidth="5" opacity="0.1" />

              {/* Avenues */}
              <line x1="200" y1="300" x2="480" y2="180" stroke="#475569" strokeWidth="10" opacity="0.25" />
              <line x1="200" y1="300" x2="80" y2="420" stroke="#475569" strokeWidth="8" opacity="0.25" />

              {/* Pharmacy Pins */}
              {pharmacies.map(p => {
                const { x, y } = projectCoords(p.position.lat, p.position.lng);
                const stock = getStockForSearch(p);
                const isSelected = selectedPharmacyId === p.id;
                
                // Color is determined by stock status. If no stock, color is gray.
                const color = stock ? getStockColor(stock.status) : "bg-slate-400";
                const hexColor = stock 
                  ? (stock.status === "green" ? "#10b981" : stock.status === "yellow" ? "#f59e0b" : "#ef4444")
                  : "#94a3b8";

                return (
                  <g
                    key={p.id}
                    transform={`translate(${x}, ${y})`}
                    onClick={() => setSelectedPharmacyId(p.id)}
                    className="cursor-pointer group"
                  >
                    {/* Ring highlight if selected */}
                    {isSelected && (
                      <circle r="15" fill="none" stroke={hexColor} strokeWidth="2.5" opacity="0.75" className="animate-ping" />
                    )}

                    <circle r="18" fill="transparent" />

                    {/* Styled Health Pin */}
                    <path 
                      d="M 0,0 C -5,-5 -8,-10 -8,-15 C -8,-20 -4,-24 0,-24 C 4,-24 8,-20 8,-15 C 8,-10 5,-5 0,0 Z" 
                      fill={hexColor}
                      stroke={isSelected ? "#ffffff" : "rgba(255,255,255,0.7)"}
                      strokeWidth={isSelected ? 2 : 1}
                      className="transition transform group-hover:scale-120 duration-200"
                    />

                    {/* Small inner cross symbol for health post */}
                    <path 
                      d="M -2.5,-15 L 2.5,-15 M 0,-17.5 L 0,-12.5"
                      stroke="#ffffff"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />

                    <title>{`${p.name}\n${stock ? getStockLabel(stock.status) : "Sem dados"}`}</title>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Map Stock Legend */}
          <div className="bg-slate-900/95 border border-white/10 rounded-lg p-2 flex gap-4 text-[9px] text-slate-300 justify-start select-none z-10 backdrop-blur-sm self-start">
            <span className="font-extrabold text-slate-400 uppercase">Estoque:</span>
            <div className="flex items-center space-x-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>Em estoque</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span>Estoque baixo</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              <span>Indisponível</span>
            </div>
          </div>

        </section>

      </div>

      {/* Selected Pharmacy Details Panel */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm text-left space-y-6">
        
        {/* Title and Address */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-slate-950 flex items-center gap-1.5">
              <Building2 className="h-5 w-5 text-blue-600" />
              <span>{selectedPharmacy.name}</span>
            </h2>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              <span>{selectedPharmacy.address}</span>
            </p>
          </div>

          <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-550 shrink-0">
            <Navigation className="h-3.5 w-3.5 text-blue-500" />
            <span>Unidade a 850m de distância</span>
          </div>
        </div>

        {/* Suggest Alternativa Próxima (R068 - criteria 5) */}
        {alternative && (
          <div className="bg-amber-50 border border-amber-250 p-4 rounded-xl flex items-start gap-3.5 text-amber-800 text-xs animate-in slide-in-from-top-2">
            <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5 animate-bounce" />
            <div className="space-y-1 flex-1">
              <p className="font-extrabold text-amber-900">Sugestão de Posto Próximo em Estoque</p>
              <p className="text-slate-650 leading-relaxed">
                Este medicamento está em falta ou baixo estoque na unidade selecionada. Sugerimos automaticamente a unidade com estoque normal mais próxima:
              </p>
              <div className="flex items-center justify-between gap-4 pt-1.5">
                <div className="text-slate-800 font-bold flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5 text-blue-600" />
                  <span>{alternative.pharmacy.name}</span>
                  <span className="text-[10px] text-slate-450 font-normal">({(alternative.distance / 1000).toFixed(1)} km de distância)</span>
                </div>
                <Button 
                  onClick={() => {
                    setSelectedPharmacyId(alternative.pharmacy.id);
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] h-7 px-3 border-none shadow-sm"
                >
                  Visualizar no Mapa
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Grid: Medicines list and Withdrawal Requirements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Medicines status list */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-450 uppercase tracking-wider flex items-center gap-1">
              <Pill className="h-4 w-4 text-blue-500" /> Disponibilidade Completa do Posto
            </h3>
            
            <div className="border border-slate-100 rounded-xl divide-y divide-slate-100 overflow-hidden bg-slate-50/50">
              {selectedPharmacy.medicines.map((med, index) => {
                const isSearched = searchQuery && (
                  med.activeIngredient.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  med.commercialName.toLowerCase().includes(searchQuery.toLowerCase())
                );
                
                return (
                  <div 
                    key={index} 
                    className={`p-3 flex justify-between items-center text-xs transition ${
                      isSearched ? "bg-blue-50/40 border-l-4 border-l-blue-500 font-semibold" : ""
                    }`}
                  >
                    <div className="text-left">
                      <p className="font-bold text-slate-900">{med.activeIngredient}</p>
                      <p className="text-[10px] text-slate-450">Nome comercial: {med.commercialName}</p>
                    </div>

                    <div className="flex flex-col items-end space-y-1">
                      <span className={`text-[8.5px] font-extrabold px-2 py-0.2 rounded border uppercase tracking-wider ${getStockBadgeStyle(med.status)}`}>
                        {getStockLabel(med.status).split(" (")[0]}
                      </span>
                      <span className="text-[8.5px] text-slate-400 font-medium">Atualizado há {med.lastUpdatedHours}h</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Withdrawal Requirements (R068 - criteria 6) */}
          <div className="space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-450 uppercase tracking-wider flex items-center gap-1 text-left">
                <FileText className="h-4 w-4 text-blue-500" /> Requisitos de Retirada & Documentos
              </h3>
              
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 text-left space-y-2.5 text-xs text-slate-650">
                <p className="font-bold text-slate-800 flex items-center gap-1">
                  <Info className="h-4 w-4 text-blue-500 shrink-0" />
                  <span>Para retirar medicamentos nesta farmácia pública, apresente:</span>
                </p>
                
                <ul className="space-y-2 relative pl-2 before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[1.5px] before:bg-blue-300">
                  {selectedPharmacy.requirements.map((req, index) => (
                    <li key={index} className="pl-2.5 leading-relaxed font-medium">
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Interest manifestation button */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={handleInterestClick}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 border-none shadow-sm rounded-lg flex items-center justify-center gap-1.5"
              >
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>Tenho Interesse neste Remédio</span>
              </Button>
            </div>
          </div>

        </div>

      </section>

    </div>
  );
}
