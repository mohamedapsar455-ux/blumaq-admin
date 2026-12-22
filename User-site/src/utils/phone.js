export const normalizeIndianMobile = (value) => String(value ?? '').replace(/\D/g, '').slice(0, 10);
export const isValidIndianMobile = (value) => /^[6-9]\d{9}$/.test(String(value ?? ''));
