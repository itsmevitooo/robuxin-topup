export function normalizePhone(raw) {
  if (!raw) return '';
  let digits = String(raw).replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (digits.startsWith('8')) {
    digits = '62' + digits;
  }
  return digits;
}

export const ADMIN_ACCOUNTS = [
  { username: 'owner', password: 'owner123', name: 'Rusdi Pratama', role: 'Owner' },
  { username: 'admin', password: 'admin123', name: 'Sinta Wijaya', role: 'Admin' },
];
