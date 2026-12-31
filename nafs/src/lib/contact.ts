/** الشخص الموثوق: يُحفظ على هذا الجهاز وحده، ولا يُزامَن ولا يُصدَّر. */
export interface Contact {
  name: string;
  phone: string;
}
const KEY = 'nafs.contact.v1';

export const cleanPhone = (raw: string) =>
  raw.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/(?!^\+)[^\d]/g, '');

export function loadContact(): Contact | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Contact | null;
    return c && typeof c.name === 'string' && typeof c.phone === 'string' && c.phone ? c : null;
  } catch {
    return null;
  }
}
export function saveContact(c: Contact | null): boolean {
  try {
    if (c) localStorage.setItem(KEY, JSON.stringify(c));
    else localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}
