// components/forms/SignupForm.tsx
"use client";

import { useState, useEffect, FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { isValidCPF } from "@/lib/validation";
import { Loader2, CheckCircle2, XCircle, AlertTriangle, Eye, EyeOff, ShieldCheck, X } from "lucide-react";
import Link from "next/link";

interface UserRecord {
  fullName: string;
  cpf: string;
  email: string;
  createdAt: string;
}

// Initial mock database seed
const SEED_USERS: UserRecord[] = [
  {
    fullName: "Maria Silva",
    cpf: "111.222.333-44",
    email: "maria@urbanfix.com",
    createdAt: new Date().toISOString(),
  },
  {
    fullName: "João Souza",
    cpf: "999.888.777-66",
    email: "joao@urbanfix.com",
    createdAt: new Date().toISOString(),
  }
];

export default function SignupForm() {
  const [fullName, setFullName] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Flow control states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successUser, setSuccessUser] = useState<UserRecord | null>(null);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoverySuccess, setRecoverySuccess] = useState("");
  const [showTermsModal, setShowTermsModal] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Password rules validation
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(password);

  const pwdScore = [hasMinLength, hasUppercase, hasLowercase, hasNumber, hasSpecialChar].filter(Boolean).length;

  // Initialize DB on component mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const existing = localStorage.getItem("urbanfix_users");
      if (!existing) {
        localStorage.setItem("urbanfix_users", JSON.stringify(SEED_USERS));
      }
    }
  }, []);

  // Live CPF Mask (000.000.000-00)
  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/\D/g, "");
    let masked = rawVal;
    if (rawVal.length > 3) {
      masked = `${rawVal.slice(0, 3)}.${rawVal.slice(3)}`;
    }
    if (rawVal.length > 6) {
      masked = `${masked.slice(0, 7)}.${rawVal.slice(6)}`;
    }
    if (rawVal.length > 9) {
      masked = `${masked.slice(0, 11)}-${rawVal.slice(9, 11)}`;
    }
    setCpf(masked.slice(0, 14));
  };

  // Client-side validation
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // 1. Mandatory fields validation
    if (!fullName.trim()) {
      newErrors.fullName = "O campo Nome Completo é obrigatório.";
    }
    if (!cpf.trim()) {
      newErrors.cpf = "O campo CPF é obrigatório.";
    }
    if (!email.trim()) {
      newErrors.email = "O campo E-mail é obrigatório.";
    }
    if (!password) {
      newErrors.password = "O campo Senha é obrigatório.";
    }
    if (!termsAccepted) {
      newErrors.terms = "Você precisa aceitar os Termos de Uso e Privacidade.";
    }

    // 4. Formatting and Integrity check
    if (cpf.trim() && !isValidCPF(cpf)) {
      newErrors.cpf = "O CPF informado é inválido matematicamente.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.trim() && !emailRegex.test(email)) {
      newErrors.email = "O formato do e-mail é inválido.";
    }

    // 5. Password Complexity check
    if (password && pwdScore < 5) {
      newErrors.password = "A senha deve atender a todos os requisitos de segurança listados abaixo.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    // Simulate Network latency
    await new Promise((resolve) => setTimeout(resolve, 1200));

    // Get current DB
    const usersRaw = localStorage.getItem("urbanfix_users");
    const currentUsers: UserRecord[] = usersRaw ? JSON.parse(usersRaw) : SEED_USERS;

    // 2. Uniqueness verification
    const cleanCpf = cpf.replace(/\D/g, "");
    const emailExists = currentUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
    const cpfExists = currentUsers.some(u => u.cpf.replace(/\D/g, "") === cleanCpf);

    if (emailExists || cpfExists) {
      setIsSubmitting(false);
      setErrors({
        general: `O ${emailExists ? "E-mail" : "CPF"} já está cadastrado no sistema.`,
        suggestRecovery: "Este e-mail ou CPF já possui uma conta cadastrada no UrbanFix."
      });
      return;
    }

    // Success and Persistence
    const newUser: UserRecord = {
      fullName: fullName.trim(),
      cpf: cpf,
      email: email.trim().toLowerCase(),
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [...currentUsers, newUser];
    localStorage.setItem("urbanfix_users", JSON.stringify(updatedUsers));

    setSuccessUser(newUser);
    setIsSubmitting(false);
    setErrors({});
  };

  const handleRecoverySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!recoveryEmail.trim()) {
      alert("Por favor, preencha o campo de e-mail.");
      return;
    }
    setRecoverySuccess(`Um link de redefinição de senha foi enviado para ${recoveryEmail}. Verifique sua caixa de entrada.`);
  };

  const getStrengthLabel = (score: number) => {
    switch (score) {
      case 0: return { label: "Nenhuma", color: "text-slate-400", barColor: "bg-slate-200", width: "w-0" };
      case 1: return { label: "Muito Fraca", color: "text-red-500", barColor: "bg-red-500", width: "w-1/5" };
      case 2: return { label: "Fraca", color: "text-orange-500", barColor: "bg-orange-500", width: "w-2/5" };
      case 3: return { label: "Média", color: "text-amber-500", barColor: "bg-amber-500", width: "w-3/5" };
      case 4: return { label: "Boa", color: "text-lime-600", barColor: "bg-lime-500", width: "w-4/5" };
      case 5: return { label: "Forte e Segura", color: "text-emerald-600", barColor: "bg-emerald-500", width: "w-full" };
      default: return { label: "Nenhuma", color: "text-slate-400", barColor: "bg-slate-200", width: "w-0" };
    }
  };

  const strength = getStrengthLabel(pwdScore);

  // 2. Suggestions / Recovery view
  if (recoveryMode) {
    return (
      <div className="w-full text-slate-900">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold tracking-tight">Recuperar Senha</h2>
          <Button 
            onClick={() => { setRecoveryMode(false); setRecoverySuccess(""); }} 
            className="text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border-none"
          >
            Voltar
          </Button>
        </div>
        
        {recoverySuccess ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg mb-6">
            <p className="text-emerald-800 text-sm font-medium">{recoverySuccess}</p>
            <Button className="w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white" onClick={() => { setRecoveryMode(false); setRecoverySuccess(""); }}>
              Voltar ao Login
            </Button>
          </div>
        ) : (
          <form onSubmit={handleRecoverySubmit} className="space-y-4">
            <p className="text-sm text-slate-500">
              Digite o e-mail ou CPF associado à sua conta. Enviaremos um link de redefinição de acesso para você.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="recoveryEmail" className="text-slate-700">E-mail ou CPF cadastrado</Label>
              <Input
                id="recoveryEmail"
                type="text"
                placeholder="Ex: maria@urbanfix.com"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                className="bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:ring-slate-900"
                required
              />
            </div>
            <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white border-none py-2 font-medium">
              Enviar link de redefinição
            </Button>
          </form>
        )}
      </div>
    );
  }

  // 3. Success View
  if (successUser) {
    return (
      <div className="w-full text-center text-slate-900 space-y-6 py-2 animate-in fade-in zoom-in-95 duration-300">
        <div className="flex justify-center">
          <div className="bg-emerald-50 p-4 rounded-full border border-emerald-100">
            <CheckCircle2 className="h-12 w-12 text-emerald-500 animate-bounce" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Conta Criada!</h2>
          <p className="text-slate-500 text-sm font-medium mt-1">Cadastro realizado com sucesso</p>
        </div>

        <div className="bg-slate-50 border border-slate-100 rounded-lg p-5 text-left space-y-3">
          <h3 className="font-semibold text-sm border-b border-slate-200 pb-2 text-slate-700 uppercase tracking-wider">Resumo do Cadastro</h3>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase">Nome Completo</p>
            <p className="text-sm font-semibold text-slate-800">{successUser.fullName}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase">CPF</p>
              <p className="text-sm font-semibold text-slate-800">{successUser.cpf}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase">E-mail</p>
              <p className="text-sm font-semibold text-slate-800 truncate">{successUser.email}</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
          Você já pode utilizar seus dados para registrar problemas urbanos de infraestrutura e saneamento na sua comunidade.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link href="/" className="flex-1">
            <Button className="w-full bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-medium py-2">
              Página Principal
            </Button>
          </Link>
          <Button 
            className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 border-none"
            onClick={() => {
              alert("Redirecionando para login... (Funcionalidade de login simulada)");
              setSuccessUser(null);
              // Clear fields
              setFullName("");
              setCpf("");
              setEmail("");
              setPassword("");
              setTermsAccepted(false);
            }}
          >
            Fazer Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full text-slate-900 relative">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold tracking-tight">Criar Conta</h2>
        <p className="text-sm text-slate-500 mt-1">
          Cadastre-se para ajudar a mapear e relatar problemas urbanos.
        </p>
      </div>

      {errors.general && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6 flex items-start space-x-3">
          <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-bold text-red-800">{errors.general}</p>
            {errors.suggestRecovery && (
              <p className="text-xs text-slate-600 mt-1">
                {errors.suggestRecovery}{" "}
                <button 
                  type="button" 
                  onClick={() => setRecoveryMode(true)}
                  className="text-blue-600 underline font-semibold hover:text-blue-500 focus:outline-none"
                >
                  Recuperar minha senha
                </button>
              </p>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name */}
        <div className="space-y-1.5">
          <Label htmlFor="fullName" className="text-slate-700 font-medium text-xs">Nome Completo *</Label>
          <Input
            id="fullName"
            type="text"
            placeholder="Digite seu nome completo"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={`bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:ring-slate-900 ${
              errors.fullName ? "border-red-500 focus:ring-red-500" : ""
            }`}
          />
          {errors.fullName && (
            <p className="text-xs text-red-600 flex items-center mt-1">
              <XCircle className="h-3.5 w-3.5 mr-1 text-red-500" /> {errors.fullName}
            </p>
          )}
        </div>

        {/* CPF */}
        <div className="space-y-1.5">
          <Label htmlFor="cpf" className="text-slate-700 font-medium text-xs">CPF *</Label>
          <Input
            id="cpf"
            type="text"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={handleCpfChange}
            className={`bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:ring-slate-900 ${
              errors.cpf ? "border-red-500 focus:ring-red-500" : ""
            }`}
          />
          {errors.cpf && (
            <p className="text-xs text-red-600 flex items-center mt-1">
              <XCircle className="h-3.5 w-3.5 mr-1 text-red-500" /> {errors.cpf}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-slate-700 font-medium text-xs">E-mail *</Label>
          <Input
            id="email"
            type="text"
            placeholder="seu.email@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:ring-slate-900 ${
              errors.email ? "border-red-500 focus:ring-red-500" : ""
            }`}
          />
          {errors.email && (
            <p className="text-xs text-red-600 flex items-center mt-1">
              <XCircle className="h-3.5 w-3.5 mr-1 text-red-500" /> {errors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-slate-700 font-medium text-xs">Senha de Acesso *</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Crie uma senha forte"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`bg-white border-slate-200 text-slate-900 placeholder-slate-400 pr-10 focus:ring-slate-900 ${
                errors.password ? "border-red-500 focus:ring-red-500" : ""
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-900 focus:outline-none"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-red-600 flex items-center mt-1">
              <XCircle className="h-3.5 w-3.5 mr-1 text-red-500" /> {errors.password}
            </p>
          )}

          {/* Password strength visual meter */}
          <div className="mt-3 bg-slate-50 border border-slate-100 p-3 rounded-md space-y-2">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400 font-medium">Força da Senha:</span>
              <span className={`font-bold ${strength.color}`}>{strength.label}</span>
            </div>
            
            {/* Strength Bar */}
            <div className="h-1.5 w-full bg-slate-150 bg-slate-200 rounded-full overflow-hidden">
              <div className={`h-full transition-all duration-300 ${strength.barColor} ${strength.width}`} />
            </div>

            {/* Checklist items */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 pt-1.5 border-t border-slate-100 text-[10px] text-slate-600">
              <div className="flex items-center space-x-1.5">
                {hasMinLength ? (
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                ) : (
                  <div className="h-3 w-3 rounded-full border border-slate-300" />
                )}
                <span className={hasMinLength ? "text-emerald-700 font-medium" : "text-slate-400"}>Mínimo de 8 caracteres</span>
              </div>
              <div className="flex items-center space-x-1.5">
                {hasUppercase ? (
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                ) : (
                  <div className="h-3 w-3 rounded-full border border-slate-300" />
                )}
                <span className={hasUppercase ? "text-emerald-700 font-medium" : "text-slate-400"}>Uma letra maiúscula</span>
              </div>
              <div className="flex items-center space-x-1.5">
                {hasLowercase ? (
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                ) : (
                  <div className="h-3 w-3 rounded-full border border-slate-300" />
                )}
                <span className={hasLowercase ? "text-emerald-700 font-medium" : "text-slate-400"}>Uma letra minúscula</span>
              </div>
              <div className="flex items-center space-x-1.5">
                {hasNumber ? (
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                ) : (
                  <div className="h-3 w-3 rounded-full border border-slate-300" />
                )}
                <span className={hasNumber ? "text-emerald-700 font-medium" : "text-slate-400"}>Pelo menos um número</span>
              </div>
              <div className="flex items-center space-x-1.5 sm:col-span-2">
                {hasSpecialChar ? (
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                ) : (
                  <div className="h-3 w-3 rounded-full border border-slate-300" />
                )}
                <span className={hasSpecialChar ? "text-emerald-700 font-medium" : "text-slate-400"}>
                  Um caractere especial (ex: @, #, $, %, etc)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Consent and Terms of Use */}
        <div className="space-y-1">
          <div className="flex items-start space-x-2 pt-2">
            <Checkbox
              id="terms"
              checked={termsAccepted}
              onCheckedChange={(checked) => setTermsAccepted(checked)}
              className={errors.terms ? "border-red-500" : ""}
            />
            <label htmlFor="terms" className="text-xs text-slate-500 leading-tight cursor-pointer select-none">
              Li e concordo com os{" "}
              <button 
                type="button" 
                onClick={() => setShowTermsModal(true)}
                className="text-blue-600 underline font-semibold hover:text-blue-800 focus:outline-none"
              >
                Termos de Uso e Política de Privacidade
              </button>{" "}
              do UrbanFix para utilização de dados. *
            </label>
          </div>
          {errors.terms && (
            <p className="text-xs text-red-600 flex items-center mt-1">
              <XCircle className="h-3.5 w-3.5 mr-1 text-red-500" /> {errors.terms}
            </p>
          )}
        </div>

        {/* Submit button */}
        <Button 
          type="submit" 
          disabled={isSubmitting} 
          className="w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 flex items-center justify-center space-x-2 border-none rounded-md"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span>Validando dados...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" />
              <span>Criar minha conta</span>
            </>
          )}
        </Button>
      </form>

      {/* Interactive Terms Modal Overlay */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 text-slate-800 relative shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[80vh]">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold flex items-center gap-2 text-slate-900">
                <ShieldCheck className="h-5 w-5 text-blue-600" /> Termos de Uso e LGPD
              </h3>
              <button 
                onClick={() => setShowTermsModal(false)}
                className="text-slate-400 hover:text-slate-900 p-1 rounded-full hover:bg-slate-100 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Content (scrollable) */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs text-slate-600 leading-relaxed scrollbar-thin">
              <p>
                Bem-vindo ao <strong>UrbanFix</strong>. Ao cadastrar-se na nossa plataforma colaborativa, você concorda em compartilhar seus dados pessoais e de localização sob os seguintes termos:
              </p>
              
              <h4 className="font-semibold text-slate-900">1. Finalidade do Tratamento de Dados (LGPD)</h4>
              <p>
                Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), coletamos o seu Nome, CPF e E-mail para:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Garantir a identificação fidedigna do denunciante, evitando fraudes ou relatos falsos.</li>
                <li>Gerar protocolos de acompanhamento das ocorrências.</li>
                <li>Comunicar atualizações de status sobre os problemas urbanos que você reportar.</li>
              </ul>

              <h4 className="font-semibold text-slate-900">2. Uso da Geolocalização e Mídia</h4>
              <p>
                As fotos, vídeos e localizações de GPS enviadas por você serão exibidas publicamente em um mapa para visualização do poder público e outros moradores. No entanto, os seus dados pessoais (CPF e E-mail) permanecerão estritamente confidenciais e nunca serão exibidos de forma aberta a outros usuários.
              </p>

              <h4 className="font-semibold text-slate-900">3. Direito de Exclusão</h4>
              <p>
                Você poderá a qualquer momento solicitar a remoção do seu cadastro e dados históricos, enviando uma solicitação em nosso canal de contato.
              </p>

              <p className="text-[10px] text-slate-400 italic">
                Última atualização: Junho de 2026.
              </p>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-100 pt-4 mt-4 flex gap-3 justify-end">
              <Button 
                onClick={() => setShowTermsModal(false)}
                className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-200"
              >
                Fechar
              </Button>
              <Button 
                onClick={() => {
                  setTermsAccepted(true);
                  setShowTermsModal(false);
                }}
                className="bg-slate-900 hover:bg-slate-800 text-white border-none"
              >
                Aceitar Termos
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
