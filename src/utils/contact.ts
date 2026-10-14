export function isHttpUrl(v: string): boolean {
  return /^https?:\/\//i.test((v || '').trim());
}

export function waLink(phone: string): string {
  let d = (phone || '').replace(/\D/g, '');
  if (d.startsWith('0')) d = '62' + d.slice(1);
  return `https://wa.me/${d}`;
}
