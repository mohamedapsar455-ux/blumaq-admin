function decimalRatio(value) {
  const text = String(value);
  const [whole, fraction = ''] = text.split('.');
  const denominator = 10n ** BigInt(fraction.length);
  return { numerator: BigInt(whole) * denominator + BigInt(fraction || '0'), denominator };
}

function roundHalfUp(numerator, denominator) {
  return (numerator * 2n + denominator) / (2n * denominator);
}

function quoteProductPriceChart(rows, ratePerG, karat, { taxPercent = 3, discount = null } = {}) {
  const rate = decimalRatio(ratePerG);
  let goldPaise = 0;
  let chargesPaise = 0;
  let discountPaise = 0;
  const breakdown = rows.map((row) => {
    let amountPaise;
    if (row.kind === 'gold') {
      const weight = decimalRatio(row.weightG?.toString?.() ?? row.weightG);
      amountPaise = Number(roundHalfUp(weight.numerator * rate.numerator * 100n, weight.denominator * rate.denominator));
      goldPaise += amountPaise;
    } else if (row.kind === 'discount') {
      amountPaise = row.valuePaise;
      discountPaise += amountPaise;
    } else {
      amountPaise = row.valuePaise;
      chargesPaise += amountPaise;
    }
    return { component: row.component, kind: row.kind, weightG: row.weightG?.toString?.() ?? row.weightG, amountPaise };
  });
  const beforeProductDiscountPaise = Math.max(0, goldPaise + chargesPaise - discountPaise);
  let productDiscountPaise = 0;
  if (discount?.value > 0) {
    if (discount.type === 'percentage') {
      const value = decimalRatio(discount.value);
      productDiscountPaise = Number(roundHalfUp(BigInt(beforeProductDiscountPaise) * value.numerator, value.denominator * 100n));
    } else if (discount.type === 'flat') {
      const value = decimalRatio(discount.value);
      productDiscountPaise = Number(roundHalfUp(value.numerator * 100n, value.denominator));
    }
  }
  if (productDiscountPaise > 0) breakdown.push({ component: 'Discount', kind: 'discount', weightG: null, amountPaise: productDiscountPaise });
  discountPaise += productDiscountPaise;
  const subtotalPaise = Math.max(0, goldPaise + chargesPaise - discountPaise);
  const tax = decimalRatio(taxPercent);
  const gstPaise = Number(roundHalfUp(BigInt(subtotalPaise) * tax.numerator, tax.denominator * 100n));
  const originalGstPaise = Number(roundHalfUp(BigInt(beforeProductDiscountPaise) * tax.numerator, tax.denominator * 100n));
  return { karat, ratePerG: String(ratePerG), breakdown, goldPaise, chargesPaise, discountPaise,
    subtotalPaise, subtotalBeforeDiscountPaise: beforeProductDiscountPaise, originalTotalPaise: beforeProductDiscountPaise + originalGstPaise,
    gstPercent: Number(taxPercent), gstPaise, totalPaise: subtotalPaise + gstPaise };
}

module.exports = { quoteProductPriceChart };
