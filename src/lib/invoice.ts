import {
  calculateGSTBreakdown, applyRoundOffRules,
  type InvoiceLineItem, type InvoiceTotals,
} from 'hsn-code-package'

/**
 * Aggregate invoice totals from line items.
 *
 * This mirrors the package's own `calculateInvoiceTotals`, but works around a
 * bug in hsn-code-package v2.3.0: that function computes the round-off as
 *
 *     roundOff = applyRoundOffRules(grandTotal - rawGrandTotal)
 *
 * and `applyRoundOffRules` throws `RangeError: amount must not be negative` for
 * any negative input. Whenever the raw grand total rounds DOWN (fractional part
 * ≤ 0.50) the round-off is negative, so the call throws on ~half of all carts.
 *
 * Here we compose the package's *safe* pure helpers — `calculateGSTBreakdown`
 * per line and `applyRoundOffRules` on the (always non-negative) running totals
 * — and compute the signed round-off ourselves. All GST math still comes from
 * the package; only the signed round-off delta is computed locally.
 */
export function computeInvoiceTotals(
  items: InvoiceLineItem[],
  isInterState: boolean,
): InvoiceTotals {
  let totalTaxableValue = 0, totalCGST = 0, totalSGST = 0, totalIGST = 0, totalCess = 0, totalTax = 0

  for (const item of items) {
    const bd = calculateGSTBreakdown(item.taxableValue, item.gstRate, {
      isInterState,
      cessRate: item.cessRate || 0,
    })
    totalTaxableValue += bd.taxableAmount
    totalCGST += bd.cgst
    totalSGST += bd.sgst
    totalIGST += bd.igst
    totalCess += bd.cess
    totalTax += bd.totalTax
  }

  const rawGrandTotal = totalTaxableValue + totalTax
  const grandTotal = Math.round(rawGrandTotal)                 // whole-rupee invoice total
  const roundOff = Math.round((grandTotal - rawGrandTotal) * 100) / 100 // signed (can be negative)

  return {
    totalTaxableValue: applyRoundOffRules(totalTaxableValue),
    totalCGST: applyRoundOffRules(totalCGST),
    totalSGST: applyRoundOffRules(totalSGST),
    totalIGST: applyRoundOffRules(totalIGST),
    totalCess: applyRoundOffRules(totalCess),
    totalTax: applyRoundOffRules(totalTax),
    grandTotal,
    roundOff,
  }
}
