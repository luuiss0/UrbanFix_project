// lib/points.ts

export interface PointTransaction {
  id: string;
  date: string;
  action: string;
  points: number;
  type: "positive" | "negative";
  details: string;
}

export interface UserProfile {
  name: string;
  cpf: string;
  email: string;
  points: number;
  badge: string;
  transactions: PointTransaction[];
}

export const BADGES = {
  INICIANTE: "Cidadão Iniciante",
  FISCAL: "Fiscal do Bairro",
  GUARDIAO: "Guardião da Cidade",
};

const INITIAL_PROFILE: UserProfile = {
  name: "Luís Silva",
  cpf: "123.456.789-00",
  email: "luis.silva@exemplo.com",
  points: 140,
  badge: BADGES.FISCAL,
  transactions: [
    {
      id: "t1",
      date: "28/06/2026, 10:15",
      action: "Cadastro Inicial",
      points: 10,
      type: "positive",
      details: "Bônus de boas-vindas ao UrbanFix",
    },
    {
      id: "t2",
      date: "28/06/2026, 14:30",
      action: "Denúncia Validada",
      points: 50,
      type: "positive",
      details: "Protocolo URB-20260608-8871 (Sinalização Vital Brasil)",
    },
    {
      id: "t3",
      date: "28/06/2026, 18:00",
      action: "Apoios Recebidos",
      points: 80,
      type: "positive",
      details: "8 apoios recebidos na ocorrência de sinalização",
    },
  ],
};

// Gets the current user profile from localStorage or sets the initial one
export function getUserProfile(): UserProfile {
  if (typeof window === "undefined") return INITIAL_PROFILE;
  
  const stored = localStorage.getItem("urbanfix_user_profile");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Error parsing user profile, resetting to initial", e);
    }
  }
  
  localStorage.setItem("urbanfix_user_profile", JSON.stringify(INITIAL_PROFILE));
  return INITIAL_PROFILE;
}

// Saves user profile to localStorage
export function saveUserProfile(profile: UserProfile): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("urbanfix_user_profile", JSON.stringify(profile));
    window.dispatchEvent(new Event("pointsUpdated"));
  }
}

// Recalculates badge based on points
export function getBadgeForPoints(points: number): string {
  if (points < 100) return BADGES.INICIANTE;
  if (points < 300) return BADGES.FISCAL;
  return BADGES.GUARDIAO;
}

// Adds points to user profile with daily cap check and weights
export function addPoints(
  action: string,
  basePoints: number,
  details: string,
  urgency?: "Baixa" | "Média" | "Alta"
): { pointsAdded: number; msg: string; profile: UserProfile } {
  const profile = getUserProfile();
  
  // Calculate weight for "Denúncia Validada"
  let pointsToEarn = basePoints;
  if (action === "Denúncia Validada" && urgency) {
    if (urgency === "Alta") pointsToEarn = Math.round(basePoints * 1.5);
    else if (urgency === "Baixa") pointsToEarn = Math.round(basePoints * 0.8);
  }

  // Calculate points earned today (Daily Cap: 100 points)
  const todayStr = new Date().toLocaleDateString("pt-BR");
  const todayTransactions = profile.transactions.filter(
    (t) => t.date.startsWith(todayStr) && t.type === "positive"
  );
  const todayEarned = todayTransactions.reduce((sum, t) => sum + t.points, 0);
  
  let finalPointsAdded = pointsToEarn;
  let isCapped = false;
  let limitMessage = "";

  if (todayEarned >= 100) {
    finalPointsAdded = 0;
    isCapped = true;
    limitMessage = " (Limite diário atingido: 100/100)";
  } else if (todayEarned + pointsToEarn > 100) {
    finalPointsAdded = 100 - todayEarned;
    isCapped = true;
    limitMessage = ` (Parcial: limite diário de 100 atingido)`;
  }

  // Create transaction
  const timestamp = new Date().toLocaleString("pt-BR");
  const transaction: PointTransaction = {
    id: `t_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    date: timestamp,
    action: action + limitMessage,
    points: finalPointsAdded,
    type: "positive",
    details: details + (urgency ? ` | Urgência: ${urgency}` : ""),
  };

  profile.transactions.unshift(transaction); // Add to the top
  profile.points += finalPointsAdded;
  profile.badge = getBadgeForPoints(profile.points);

  saveUserProfile(profile);

  let message = "";
  if (finalPointsAdded > 0) {
    message = `Você ganhou +${finalPointsAdded} pontos: ${action}!`;
    if (isCapped) {
      message += " (Alguns pontos foram limitados pelo teto diário)";
    }
  } else {
    message = `Pontuação diária máxima atingida. Nenhuma pontuação adicionada para: ${action}.`;
  }

  return { pointsAdded: finalPointsAdded, msg: message, profile };
}

// Removes points (Estorno/Audit)
export function removePoints(
  action: string,
  basePoints: number,
  details: string
): { pointsRemoved: number; msg: string; profile: UserProfile } {
  const profile = getUserProfile();
  
  const timestamp = new Date().toLocaleString("pt-BR");
  const transaction: PointTransaction = {
    id: `t_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    date: timestamp,
    action: `Estorno - ${action}`,
    points: basePoints,
    type: "negative",
    details: details,
  };

  profile.transactions.unshift(transaction);
  profile.points = Math.max(0, profile.points - basePoints); // Never go below 0
  profile.badge = getBadgeForPoints(profile.points);

  saveUserProfile(profile);

  return {
    pointsRemoved: basePoints,
    msg: `Pontos estornados: -${basePoints} pontos por ${action}.`,
    profile,
  };
}

// Mocks the Leaderboard including the active citizen
export function getLeaderboard(): { name: string; points: number; badge: string; isCurrentUser?: boolean }[] {
  const profile = getUserProfile();
  
  const mockCitizens = [
    { name: "Mariana Costa", points: 450, badge: BADGES.GUARDIAO },
    { name: "Carlos Santos", points: 320, badge: BADGES.GUARDIAO },
    { name: "Ana Oliveira", points: 195, badge: BADGES.FISCAL },
    { name: "Pedro Gomes", points: 85, badge: BADGES.INICIANTE },
    { name: "Beatriz Sousa", points: 45, badge: BADGES.INICIANTE },
  ];

  // Insert current user
  const ranking = [
    ...mockCitizens,
    { name: profile.name, points: profile.points, badge: profile.badge, isCurrentUser: true }
  ];

  // Sort by points desc
  ranking.sort((a, b) => b.points - a.points);
  
  return ranking;
}
