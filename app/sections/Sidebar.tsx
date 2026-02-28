'use client'

import { useState } from 'react'
import { FiHome, FiPackage, FiCalendar, FiFolder, FiSend, FiLayers, FiShield, FiBarChart2, FiSettings, FiMenu, FiX } from 'react-icons/fi'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

interface SidebarProps {
  activeScreen: string
  onNavigate: (screen: string) => void
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: FiHome },
  { id: 'product-import', label: 'Product Import', icon: FiPackage },
  { id: 'content-calendar', label: 'Content Calendar', icon: FiCalendar },
  { id: 'asset-manager', label: 'Asset Manager', icon: FiFolder },
  { id: 'publish-center', label: 'Publish Center', icon: FiSend },
  { id: 'experiments', label: 'Experiments', icon: FiLayers },
  { id: 'compliance', label: 'Compliance Center', icon: FiShield },
  { id: 'analytics', label: 'Analytics', icon: FiBarChart2 },
  { id: 'settings', label: 'Settings', icon: FiSettings },
]

export default function Sidebar({ activeScreen, onNavigate }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="fixed top-4 left-4 z-50 md:hidden p-2 rounded-none border border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)] text-[hsl(0,0%,92%)]"
      >
        {collapsed ? <FiX size={20} /> : <FiMenu size={20} />}
      </button>

      <aside
        className={`${collapsed ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:relative z-40 h-screen flex flex-col border-r border-[hsl(0,0%,15%)] bg-[hsl(0,0%,7%)] transition-transform duration-200 ${collapsed ? 'w-64' : 'w-64'} md:w-64`}
      >
        {/* Logo */}
        <div className="px-6 py-6">
          <h1 className="font-serif text-xl tracking-[-0.02em] text-[hsl(0,0%,92%)] leading-[1.7]">
            SalesEngine
          </h1>
          <span className="text-xs tracking-widest uppercase text-[hsl(0,0%,55%)]">
            AI
          </span>
        </div>

        <Separator className="bg-[hsl(0,0%,15%)]" />

        {/* Navigation */}
        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = activeScreen === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id)
                    setCollapsed(false)
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm tracking-[-0.02em] transition-colors duration-150 rounded-none ${isActive ? 'bg-[hsl(0,0%,15%)] text-[hsl(0,0%,92%)] border-l-2 border-[hsl(0,70%,55%)]' : 'text-[hsl(0,0%,55%)] hover:text-[hsl(0,0%,85%)] hover:bg-[hsl(0,0%,12%)]'}`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </ScrollArea>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[hsl(0,0%,15%)]">
          <p className="text-[10px] text-[hsl(0,0%,40%)] tracking-widest uppercase">
            Automated Affiliate Engine
          </p>
        </div>
      </aside>

      {/* Mobile overlay */}
      {collapsed && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setCollapsed(false)}
        />
      )}
    </>
  )
}
