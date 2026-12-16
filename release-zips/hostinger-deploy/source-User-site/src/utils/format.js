export function formatPrice(paise) {
  return '₹' + Math.round(paise / 100).toLocaleString('en-IN');
}

export function formatPriceFromRupees(rupees) {
  return '₹' + Math.round(rupees).toLocaleString('en-IN');
}
