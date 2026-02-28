'use client'

import React, { useState } from 'react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { FiActivity } from 'react-icons/fi'

import Sidebar from './sections/Sidebar'
import DashboardSection from './sections/DashboardSection'
import ProductImportSection from './sections/ProductImportSection'
import ContentCalendarSection from './sections/ContentCalendarSection'
import AssetManagerSection from './sections/AssetManagerSection'
import PublishCenterSection from './sections/PublishCenterSection'
import ExperimentsSection from './sections/ExperimentsSection'
import ComplianceCenterSection from './sections/ComplianceCenterSection'
import AnalyticsSection from './sections/AnalyticsSection'
import SettingsSection from './sections/SettingsSection'

/* ------------------------------------------------------------------ */
/* Theme                                                               */
/* ------------------------------------------------------------------ */
const THEME_VARS = {
  '--background': '0 0% 6%',
  '--foreground': '0 0% 92%',
  '--card': '0 0% 8%',
  '--card-foreground': '0 0% 92%',
  '--popover': '0 0% 10%',
  '--popover-foreground': '0 0% 92%',
  '--primary': '0 0% 92%',
  '--primary-foreground': '0 0% 6%',
  '--secondary': '0 0% 12%',
  '--secondary-foreground': '0 0% 85%',
  '--accent': '0 70% 55%',
  '--accent-foreground': '0 0% 98%',
  '--destructive': '0 70% 55%',
  '--muted': '0 0% 15%',
  '--muted-foreground': '0 0% 55%',
  '--border': '0 0% 18%',
  '--input': '0 0% 22%',
  '--ring': '0 70% 55%',
  '--radius': '0rem',
  '--chart-1': '0 0% 92%',
  '--chart-2': '0 70% 55%',
  '--chart-3': '220 60% 55%',
  '--chart-4': '0 0% 55%',
  '--chart-5': '0 0% 40%',
} as React.CSSProperties

/* ------------------------------------------------------------------ */
/* Agent Registry                                                      */
/* ------------------------------------------------------------------ */
const AGENTS = [
  { id: '69a2f94e617524a6e288b9ba', name: 'Pipeline Orchestrator', purpose: 'Coordinates daily content pipeline' },
  { id: '69a2f8e5944ebcd883b3b36f', name: 'Product Intelligence', purpose: 'Extracts product briefs & messaging' },
  { id: '69a2f8e6617524a6e288b9b8', name: 'Market Research', purpose: 'Finds trending topics & hashtags' },
  { id: '69a2f8e602d22f6533d62dd3', name: 'Viral Screening', purpose: 'Analyzes viral patterns & hooks' },
  { id: '69a2f8e6944ebcd883b3b371', name: 'Content Strategy', purpose: 'Creates content calendars & briefs' },
  { id: '69a2f8e6e6ad17493af399a9', name: 'Script & Copywriting', purpose: 'Generates A/B/C script variants' },
  { id: '69a2f935906a4d3bc28cc469', name: 'Compliance & Risk', purpose: 'Checks FTC/UWG compliance' },
  { id: '69a2f9217d10af8965e14aca', name: 'Video Creation', purpose: 'Produces video specs & renders' },
  { id: '69a2f92167fffbc37f7650c5', name: 'Social Publishing', purpose: 'Schedules & formats posts' },
  { id: '69a2f921e6ad17493af399ab', name: 'Performance Analytics', purpose: 'Analyzes metrics & revenue' },
  { id: '69a2f9227dae55a11f83a1b4', name: 'Optimization & Learning', purpose: 'Finds winning patterns & tests' },
]

/* ------------------------------------------------------------------ */
/* ErrorBoundary                                                       */
/* ------------------------------------------------------------------ */
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(0 0% 6%)', color: 'hsl(0 0% 92%)' }}>
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-sm mb-4" style={{ color: 'hsl(0 0% 55%)' }}>{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 text-sm"
              style={{ background: 'hsl(0 70% 55%)', color: 'white' }}
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function Page() {
  const [activeScreen, setActiveScreen] = useState('dashboard')
  const [showSample, setShowSample] = useState(false)

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="flex h-screen bg-background text-foreground font-sans">
        {/* Sidebar */}
        <Sidebar activeScreen={activeScreen} onNavigate={setActiveScreen} />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          {/* Top Bar */}
          <div className="sticky top-0 z-20 flex items-center justify-between px-8 py-4 border-b border-border bg-background/95 backdrop-blur-sm">
            <div />
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
                Sample Data
              </Label>
              <Switch
                id="sample-toggle"
                checked={showSample}
                onCheckedChange={setShowSample}
              />
            </div>
          </div>

          {/* Content */}
          <div className="p-8" style={{ letterSpacing: '-0.02em', lineHeight: '1.7' }}>
            {activeScreen === 'dashboard' && <DashboardSection showSample={showSample} />}
            {activeScreen === 'product-import' && <ProductImportSection showSample={showSample} />}
            {activeScreen === 'content-calendar' && <ContentCalendarSection showSample={showSample} />}
            {activeScreen === 'asset-manager' && <AssetManagerSection showSample={showSample} />}
            {activeScreen === 'publish-center' && <PublishCenterSection showSample={showSample} />}
            {activeScreen === 'experiments' && <ExperimentsSection showSample={showSample} />}
            {activeScreen === 'compliance' && <ComplianceCenterSection showSample={showSample} />}
            {activeScreen === 'analytics' && <AnalyticsSection showSample={showSample} />}
            {activeScreen === 'settings' && <SettingsSection showSample={showSample} />}
          </div>

          {/* Agent Status Footer */}
          <div className="border-t border-border px-8 py-4">
            <div className="flex items-center gap-2 mb-2">
              <FiActivity size={12} className="text-muted-foreground" />
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Agent Network</span>
              <Badge className="rounded-none text-[10px] bg-green-500/10 text-green-400 border-green-500/30 ml-1">
                {AGENTS.length} Connected
              </Badge>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {AGENTS.map((agent) => (
                <div key={agent.id} className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400/60" />
                  <span className="text-[10px] text-muted-foreground">{agent.name}</span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
