import {
  isValidKenyanPhone,
  normalizeKenyanPhone,
} from "./kenyaPhone";

export function prepareMarketplaceMpesaPayment(
  phone: string,
  amount: number
) {
  const normalizedPhone = normalizeKenyanPhone(phone);

  if (!isValidKenyanPhone(normalizedPhone)) {
    throw new Error("Enter a valid Kenyan M-Pesa phone number.");
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Payment amount must be greater than zero.");
  }

  return {
    phone_number: normalizedPhone,
    amount: Math.round(amount * 100) / 100,
    payment_method: "MPESA",
  };
}
