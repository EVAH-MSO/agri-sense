export function normalizeKenyanPhone(value: string): string {
  let phone = value.trim().replace(/[\s()-]/g, "");

  if (phone.startsWith("+254")) {
    phone = phone.slice(1);
  } else if (phone.startsWith("254")) {
    // Already in international format.
  } else if (phone.startsWith("0")) {
    phone = `254${phone.slice(1)}`;
  } else if (/^[17]\d{8}$/.test(phone)) {
    phone = `254${phone}`;
  }

  return phone;
}

export function isValidKenyanPhone(value: string): boolean {
  return /^254(?:7|1)\d{8}$/.test(normalizeKenyanPhone(value));
}

export function formatKenyanPhone(value: string): string {
  const phone = normalizeKenyanPhone(value);

  if (!isValidKenyanPhone(phone)) return value;

  return `+${phone}`;
}
