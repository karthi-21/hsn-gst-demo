/**
 * Product catalog for the interactive shop demo.
 *
 * IMPORTANT: products store only a real HSN code + a price + a friendly name.
 * The GST rate is NOT stored here — it is auto-detected at runtime by calling
 * `getHsnByExactCodeWithRate(hsnCode)` from hsn-code-package. Every HSN code
 * below is a real CBIC code and its rate is whatever the package returns.
 */

export interface Product {
  id: string
  name: string
  emoji: string
  hsnCode: string
  price: number       // unit price in INR (the merchant's price, pre-tax)
  unit: string
}

export interface Shop {
  id: string
  name: string
  tagline: string
  icon: string        // lucide icon name handled in component
  accent: string      // tailwind color key
  products: Product[]
}

export const SHOPS: Shop[] = [
  {
    id: 'clothing',
    name: 'Vastra Clothing Co.',
    tagline: 'Apparel, footwear & textiles',
    icon: 'shirt',
    accent: 'rose',
    products: [
      { id: 'c1',  name: 'Cotton T-Shirt',        emoji: '👕', hsnCode: '61091000', price: 499,  unit: 'pc'  },
      { id: 'c2',  name: "Men's Formal Shirt",     emoji: '👔', hsnCode: '62052000', price: 1299, unit: 'pc'  },
      { id: 'c3',  name: "Women's Dress",          emoji: '👗', hsnCode: '62046200', price: 2199, unit: 'pc'  },
      { id: 'c4',  name: 'Wool Sweater',           emoji: '🧶', hsnCode: '61102000', price: 1799, unit: 'pc'  },
      { id: 'c5',  name: 'Winter Overcoat',        emoji: '🧥', hsnCode: '61011010', price: 3499, unit: 'pc'  },
      { id: 'c6',  name: 'Cotton Socks (3 pair)',  emoji: '🧦', hsnCode: '61151100', price: 299,  unit: 'set' },
      { id: 'c7',  name: 'Silk Saree',             emoji: '🥻', hsnCode: '50072010', price: 5999, unit: 'pc'  },
      { id: 'c8',  name: 'Denim Fabric (jeans)',   emoji: '👖', hsnCode: '52113240', price: 1599, unit: 'pc'  },
      { id: 'c9',  name: 'Cotton Bed Linen Set',   emoji: '🛏️', hsnCode: '63023100', price: 2499, unit: 'set' },
      { id: 'c10', name: 'Leather Formal Shoes',   emoji: '👞', hsnCode: '64039910', price: 3299, unit: 'pair'},
      { id: 'c11', name: 'Running Shoes',          emoji: '👟', hsnCode: '64041910', price: 2799, unit: 'pair'},
      { id: 'c12', name: 'Leather Handbag',        emoji: '👜', hsnCode: '42022210', price: 4499, unit: 'pc'  },
      { id: 'c13', name: 'Baseball Cap',           emoji: '🧢', hsnCode: '65050010', price: 599,  unit: 'pc'  },
      { id: 'c14', name: 'Velvet Pile Fabric',     emoji: '🧵', hsnCode: '58011000', price: 899,  unit: 'm'   },
    ],
  },
  {
    id: 'electronics',
    name: 'Voltix Electronics',
    tagline: 'Devices, gadgets & appliances',
    icon: 'cpu',
    accent: 'blue',
    products: [
      { id: 'e1',  name: 'Smartphone',             emoji: '📱', hsnCode: '85176290', price: 24999, unit: 'pc' },
      { id: 'e2',  name: 'Laptop',                 emoji: '💻', hsnCode: '84713010', price: 58999, unit: 'pc' },
      { id: 'e3',  name: 'LED Monitor 27"',        emoji: '🖥️', hsnCode: '85287100', price: 14999, unit: 'pc' },
      { id: 'e4',  name: 'Wireless Headphones',    emoji: '🎧', hsnCode: '85183000', price: 1999,  unit: 'pc' },
      { id: 'e5',  name: 'USB-C Cable',            emoji: '🔌', hsnCode: '85444299', price: 399,   unit: 'pc' },
      { id: 'e6',  name: 'Fast Charger 65W',       emoji: '⚡', hsnCode: '85044090', price: 1299,  unit: 'pc' },
      { id: 'e7',  name: 'Power Bank 20000mAh',    emoji: '🔋', hsnCode: '85076000', price: 1499,  unit: 'pc' },
      { id: 'e8',  name: 'SSD 1TB',                emoji: '💾', hsnCode: '85232100', price: 6999,  unit: 'pc' },
      { id: 'e9',  name: 'Smart Watch',            emoji: '⌚', hsnCode: '91011100', price: 12999, unit: 'pc' },
      { id: 'e10', name: 'Refrigerator 250L',      emoji: '❄️', hsnCode: '84181010', price: 32999, unit: 'pc' },
      { id: 'e11', name: 'Air Conditioner 1.5T',   emoji: '🌬️', hsnCode: '84151010', price: 38999, unit: 'pc' },
      { id: 'e12', name: 'Microwave / Water Heater',emoji: '♨️', hsnCode: '85165000', price: 8999,  unit: 'pc' },
      { id: 'e13', name: 'Inkjet Printer',         emoji: '🖨️', hsnCode: '84433100', price: 7499,  unit: 'pc' },
    ],
  },
  {
    id: 'pharma',
    name: 'MediCare Pharmacy',
    tagline: 'Medicines, devices & care',
    icon: 'pill',
    accent: 'emerald',
    products: [
      { id: 'p1',  name: 'Paracetamol Tablets',    emoji: '💊', hsnCode: '30049099', price: 45,   unit: 'strip' },
      { id: 'p2',  name: 'Antibiotic Capsules',    emoji: '💊', hsnCode: '30041010', price: 120,  unit: 'strip' },
      { id: 'p3',  name: 'Thyroid Tablets',        emoji: '💊', hsnCode: '30043200', price: 180,  unit: 'strip' },
      { id: 'p4',  name: 'Bandage Roll',           emoji: '🩹', hsnCode: '30051090', price: 85,   unit: 'pc'    },
      { id: 'p5',  name: 'Surgical Gauze',         emoji: '🩹', hsnCode: '30059010', price: 150,  unit: 'pack'  },
      { id: 'p6',  name: 'Antiseptic Gel',         emoji: '🧴', hsnCode: '30067000', price: 95,   unit: 'pc'    },
      { id: 'p7',  name: 'Vaccine Vial',           emoji: '🧪', hsnCode: '30021011', price: 650,  unit: 'vial'  },
      { id: 'p8',  name: 'Disposable Syringe',     emoji: '💉', hsnCode: '90183100', price: 15,   unit: 'pc'    },
      { id: 'p9',  name: 'BP Monitor',             emoji: '🩺', hsnCode: '90189099', price: 1899, unit: 'pc'    },
      { id: 'p10', name: 'Digital Thermometer',    emoji: '🌡️', hsnCode: '90251910', price: 299,  unit: 'pc'    },
      { id: 'p11', name: 'Medicated Soap',         emoji: '🧼', hsnCode: '34011190', price: 65,   unit: 'pc'    },
      { id: 'p12', name: 'Surface Disinfectant',   emoji: '🧴', hsnCode: '38089400', price: 199,  unit: 'bottle'},
      { id: 'p13', name: 'ORS Glucose Powder',     emoji: '🥤', hsnCode: '17021110', price: 25,   unit: 'pack'  },
      { id: 'p14', name: 'Vitamin Supplement',     emoji: '💊', hsnCode: '21069099', price: 350,  unit: 'bottle'},
    ],
  },
]

// State codes for the supplier/place-of-supply pickers (drives CGST+SGST vs IGST).
export const STATE_OPTIONS: { code: string; name: string }[] = [
  { code: '07', name: 'Delhi' },
  { code: '09', name: 'Uttar Pradesh' },
  { code: '19', name: 'West Bengal' },
  { code: '24', name: 'Gujarat' },
  { code: '27', name: 'Maharashtra' },
  { code: '29', name: 'Karnataka' },
  { code: '32', name: 'Kerala' },
  { code: '33', name: 'Tamil Nadu' },
  { code: '36', name: 'Telangana' },
]
