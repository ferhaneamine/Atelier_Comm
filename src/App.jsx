import { Navigate, Route, Routes } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import AppLayout from './layouts/AppLayout'
import Dashboard from './pages/Dashboard'
import MoaCommandCenter from './pages/MoaCommandCenter'
import NetworkAreas from './pages/NetworkAreas'
import Optimization from './pages/Optimization'
import MOAAlgorithm from './pages/MOAAlgorithm'
import Results from './pages/Results'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import MathematicalModel from './pages/MathematicalModel'
import Button from './components/ui/Button'

function NotFound() {
  return (
    <div className="card mx-auto mt-12 max-w-lg p-8 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <p className="mt-5 font-display text-2xl font-bold text-slate-950">Page not found</p>
      <p className="mt-2 text-sm text-slate-500">
        The page you requested does not exist in this NETOPTIM workspace.
      </p>
      <Button className="mt-6" onClick={() => window.location.assign('/')}>
        Return to dashboard
      </Button>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="command" element={<MoaCommandCenter />} />
        <Route path="areas" element={<NetworkAreas />} />
        <Route path="optimization" element={<Optimization />} />
        <Route path="moa" element={<MOAAlgorithm />} />
        <Route path="results" element={<Results />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="model" element={<MathematicalModel />} />
        <Route path="settings" element={<Settings />} />
        <Route path="dashboard" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
