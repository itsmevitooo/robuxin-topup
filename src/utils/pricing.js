export function calculateOrderTotals({
  subtotal = 0,
  discount = 0,
  feeType = 'fixed',
  feeValue = 0,
}) {
  const cleanSubtotal = Math.max(0, Math.round(Number(subtotal || 0)));
  const cleanDiscount = Math.min(cleanSubtotal, Math.max(0, Math.round(Number(discount || 0))));
  const ppn = Math.round(cleanSubtotal * 0.12);
  const adminFee =
    feeType === 'percent'
      ? Math.round((cleanSubtotal * Number(feeValue || 0)) / 100)
      : Math.round(Number(feeValue || 0));
  const total = Math.max(0, cleanSubtotal + ppn + adminFee - cleanDiscount);

  return {
    subtotal: cleanSubtotal,
    ppn,
    adminFee,
    discount: cleanDiscount,
    total,
  };
}
