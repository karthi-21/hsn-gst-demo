# hsn-gst-demo

> An interactive demo & living documentation site for the [`hsn-code-package`](https://www.npmjs.com/package/hsn-code-package) npm package — built as workflows, not walls of text.

**🔗 Live demo → [hsn-gst-demo.karthi-21.com](https://hsn-gst-demo.karthi-21.com/)**

Every page runs the package **live in your browser**: HSN/SAC lookup, GST rate detection, CGST/SGST/IGST math, GSTIN/PAN validation, invoicing, and export — all driven by `hsn-code-package` and nothing else. No backend, no API calls.

---

## ✨ The highlight: Shop & Billing

A working point-of-sale across three storefronts — 🧥 **clothing**, 💻 **electronics**, and 💊 **pharmacy** — with **41 real products**.

The key idea: a product stores only an **HSN code + price + name**. Everything tax-related is derived live:

1. **GST auto-detected** from the HSN code → `getHsnByExactCodeWithRate(hsnCode)`
2. **Tax type** (CGST+SGST vs IGST) from supplier/customer state → `getApplicableTaxType(a, b)`
3. **Per-line tax** → `calculateGSTBreakdown(value, rate, { isInterState, cessRate })`
4. **Rate-wise summary** → `generateGSTR1Summary(items)`

Add items to the cross-shop cart and watch the whole bill — taxes, cess, round-off, GSTR-1 breakdown — recompute instantly. Nothing is hard-coded; every rate comes from the package's dataset.

---

## 📄 Pages

| Page | Route | Package APIs demoed |
| ---- | ----- | ------------------- |
| **Overview** | `/` | `getStats`, live `searchHsn`, `calculateGSTBreakdown`, `validateGSTIN` |
| **Shop & Billing** ⭐ | `/shop` | `getHsnByExactCodeWithRate`, `calculateGSTBreakdown`, `getApplicableTaxType`, `generateGSTR1Summary` |
| **HSN Explorer** | `/hsn` | `searchHsn`, `getDesByCode`, `getHsnByExactCode`, `getHsnChapter`, `getChapterSummary`, `findCodesByDescription`, `bulkValidateHsnCodes`, `getHsnByRateSlabs` |
| **GST Calculator** | `/gst-calculator` | `calculateTax`, `calculateGSTBreakdown`, `reverseCalculateTax`, `getApplicableTaxType`, `groupItemsByTaxRate`, `applyRoundOffRules` |
| **Invoice Builder** | `/invoice` | `generateGSTR1Summary`, `groupItemsByTaxRate`, `exportToCSV`, `exportToJSON`, `getHsnByExactCodeWithRate` |
| **GSTIN & PAN** | `/gstin` | `validateGSTIN`, `getGSTINComponents`, `formatGSTIN`, `getStateFromGSTIN`, `isValidPAN` |
| **SAC Codes** | `/sac` | `getAllSac`, `getSacByCode`, `searchSac`, `getCodeDetails` |
| **Bulk & Export** | `/bulk-export` | `bulkValidateHsnCodes`, `exportToCSV`, `exportToJSON`, `generateGSTR1Summary`, `getHsnByRateSlabs` |

---

## 🚀 Quick start

```bash
npm install
npm run dev        # → http://localhost:5173
```

```bash
npm run build      # type-check + production bundle into dist/
npm run preview    # serve the production build
```

Requires Node ≥ 18.

---

## 🧱 Tech stack

- **React 18** + **TypeScript** (strict) + **React Router**
- **Vite 5** for dev/build
- **Tailwind CSS** for styling
- **lucide-react** for icons
- **hsn-code-package** — the star of the show (the only data/logic dependency)

---

## 🗂️ Project structure

```
src/
├── App.tsx                 # routes
├── components/
│   ├── Layout.tsx          # sidebar + shell
│   ├── CodeSnippet.tsx     # copy-able, syntax-highlighted code blocks
│   └── ResultTable.tsx     # shared HSN result table
├── data/
│   └── catalog.ts          # 41 products (HSN code + price only — rates are runtime)
├── lib/
│   └── invoice.ts          # safe invoice-totals helper (see "Workarounds")
└── pages/                  # one file per demo page
```

---

## 🔧 Workarounds for using the CJS package in the browser

Two things in `hsn-code-package` v2.3.0 needed handling to make this site work. Both are documented inline where they live.

### 1. `__dirname` data loading → custom Vite plugin

The package loads its JSON via `require(path.join(__dirname, 'data', '*.json'))`, which neither esbuild nor Rollup can statically resolve for the browser (the data wouldn't bundle and `path` would be externalized). [`vite.config.ts`](vite.config.ts) rewrites those calls to static relative requires during **both** dev pre-bundling and the production build, so the full 12,604-code dataset bundles in.

### 2. `calculateInvoiceTotals` crash on negative round-off

The package's `calculateInvoiceTotals` does `roundOff = applyRoundOffRules(grandTotal - rawGrandTotal)`, but `applyRoundOffRules` throws `RangeError` on negatives. Whenever the raw total rounds **down** (fractional part ≤ ₹0.50) the round-off is negative, so it throws on ~half of all carts.

[`src/lib/invoice.ts`](src/lib/invoice.ts) provides `computeInvoiceTotals`, which composes the package's *safe* primitives (`calculateGSTBreakdown` + `applyRoundOffRules`) and computes the signed round-off directly. Used by the Shop and Invoice pages.

> **Upstream fix** (one line in the package's `gst.js`):
> ```js
> const roundOff = Math.round((grandTotal - rawGrandTotal) * 100) / 100;
> ```
> Once published, the demo can call `calculateInvoiceTotals` directly again.

---

## 📦 About the package

`hsn-code-package` is a zero-dependency HSN/SAC lookup + GST toolkit for India: 12,604 HSN codes, 496 SAC codes, chapter-level GST rates (CBIC Notification 09/2025-CT(Rate)), GSTIN/PAN validation, and invoice/export helpers.

- npm: https://www.npmjs.com/package/hsn-code-package
- Repo: https://github.com/karthi-21/HSN-Code-Package
- Author: [Karthikeyan](https://karthi-21.com/) ([@karthi-21](https://github.com/karthi-21))

> GST rates are mapped at chapter granularity for developer convenience — verify against the official CBIC notification for legal/billing use.

---

## License

ISC
