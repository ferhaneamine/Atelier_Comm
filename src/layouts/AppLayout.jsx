import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import ToastContainer from '../components/ui/ToastContainer'

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setSidebarOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [sidebarOpen])

  return (
    <div className="min-h-screen bg-[#f4f6fa]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="print-full min-h-screen lg:pl-[272px]">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="app-background mx-auto min-h-[calc(100vh-70px)] max-w-[1580px] px-4 py-5 sm:px-5 sm:py-6 lg:px-7 lg:py-7">
          <Outlet />
          <footer className="no-print mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-200/70 py-5 text-[9.5px] text-slate-400 sm:flex-row">
            <p>© 2026 NETOPTIM · Smart Telecommunications Network Optimization</p>
            <p className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              Demo workspace data · live MOMOA engine on Command Center
            </p>
          </footer>
        </main>
      </div>
      <ToastContainer />
    </div>
  )
}
