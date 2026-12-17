export function normalizeWhatsAppDigits(rawNumber: string): string {
  const digits = rawNumber.replace(/\D/g, '');
  if (!digits) return '2348035550194';
  if (digits.startsWith('0') && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppLink(whatsappNumber: string, message: string): string {
  const normalized = normalizeWhatsAppDigits(whatsappNumber);
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${normalized}?text=${encoded}`;
}

export function buildPropertyWhatsAppMessage(
  propertyTitle: string,
  referenceCode: string,
  pageUrl: string
): string {
  return `Hi Olat Realtors, I'm interested in ${propertyTitle} (Ref ${referenceCode}) – ${pageUrl}`;
}
