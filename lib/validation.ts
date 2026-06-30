// lib/validation.ts
export function isValidCPF(cpf: string): boolean {
  // Remove non-numeric characters
  const cleaned = cpf.replace(/\D/g, "");
  if (cleaned.length !== 11) return false;
  // Reject known invalid CPFs (all digits equal)
  if (/^(\d)\1{10}$/.test(cleaned)) return false;
  const digits = cleaned.split('').map(d => parseInt(d, 10));
  // Validate first check digit
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += digits[i] * (10 - i);
  let remainder = (sum * 10) % 11;
  if (remainder === 10) remainder = 0;
  if (remainder !== digits[9]) return false;
  // Validate second check digit
  sum = 0;
  for (let i = 0; i < 10; i++) sum += digits[i] * (11 - i);
  remainder = (sum * 10) % 11;
  if (remainder === 10) remainder = 0;
  return remainder === digits[10];
}
