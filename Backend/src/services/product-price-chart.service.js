function decimalRatio(value) {
  const text = String(value);
  const [whole, fraction = ''] = text.split('.');
  const denominator = 10n ** BigInt(fraction.length);
  return { numerator: BigInt(whole) * denominator + BigInt(fraction || '0'), denominator };
}

function roundHalfUp(numerator, denominator) {
  return (numerator * 2n + denominator) / (2n * denominator);
}

function quoteProductPriceChart(rows, ratePerG, karat) {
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
  const subtotalPaise = Math.max(0, goldPaise + chargesPaise - discountPaise);
  const gstPaise = Number(roundHalfUp(BigInt(subtotalPaise) * 3n, 100n));
  return { karat, ratePerG: String(ratePerG), breakdown, goldPaise, chargesPaise, discountPaise,
    subtotalPaise, gstPercent: 3, gstPaise, totalPaise: subtotalPaise + gstPaise };
}

module.exports = { quoteProductPriceChart };
