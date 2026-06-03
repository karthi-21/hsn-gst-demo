import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import ShopPOS from './pages/ShopPOS'
import HSNExplorer from './pages/HSNExplorer'
import GSTCalculator from './pages/GSTCalculator'
import InvoiceBuilder from './pages/InvoiceBuilder'
import GSTINValidator from './pages/GSTINValidator'
import SACCodes from './pages/SACCodes'
import BulkExport from './pages/BulkExport'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<ShopPOS />} />
          <Route path="hsn" element={<HSNExplorer />} />
          <Route path="gst-calculator" element={<GSTCalculator />} />
          <Route path="invoice" element={<InvoiceBuilder />} />
          <Route path="gstin" element={<GSTINValidator />} />
          <Route path="sac" element={<SACCodes />} />
          <Route path="bulk-export" element={<BulkExport />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
