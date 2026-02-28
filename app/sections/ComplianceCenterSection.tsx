'use client'

import { useState } from 'react'
import { FiShield, FiLoader, FiAlertTriangle, FiAlertCircle, FiInfo, FiCheckCircle, FiRefreshCw } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { callAIAgent } from '@/lib/aiAgent'

interface ComplianceCenterProps {
  showSample: boolean
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1 text-[hsl(0,0%,92%)]">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1 text-[hsl(0,0%,92%)]">{line.slice(3)}</h3>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-[hsl(0,0%,75%)]">{line.slice(2)}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-[hsl(0,0%,75%)]">{line}</p>
      })}
    </div>
  )
}

const SAMPLE_ISSUES = [
  { id: '1', severity: 'critical', title: 'Missing affiliate disclosure', asset: 'Script Variant A', description: 'FTC requires clear "#ad" or "Affiliate" disclosure at the beginning of content', fix: 'Add "Werbung" label in first 3 seconds of video' },
  { id: '2', severity: 'warning', title: 'Unsubstantiated health claim', asset: 'Script Variant B', description: '"Clinically proven to boost energy by 300%" - needs citation or removal', fix: 'Replace with "May help support energy levels*" and add disclaimer' },
  { id: '3', severity: 'warning', title: 'Missing price disclaimer', asset: 'Script Variant C', description: 'Mentioning price without noting it may vary', fix: 'Add "Preis kann variieren" footnote' },
  { id: '4', severity: 'info', title: 'Hashtag compliance', asset: 'All Scripts', description: 'Consider adding #Anzeige for German market compliance', fix: 'Append #Anzeige to all German-market posts' },
]

const SEVERITY_CONFIG: Record<string, { icon: typeof FiAlertTriangle; color: string; bgColor: string }> = {
  critical: { icon: FiAlertCircle, color: 'text-red-400', bgColor: 'bg-red-500/10 border-red-500/30' },
  warning: { icon: FiAlertTriangle, color: 'text-yellow-400', bgColor: 'bg-yellow-500/10 border-yellow-500/30' },
  info: { icon: FiInfo, color: 'text-blue-400', bgColor: 'bg-blue-500/10 border-blue-500/30' },
}

export default function ComplianceCenterSection({ showSample }: ComplianceCenterProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [complianceData, setComplianceData] = useState<Record<string, string> | null>(null)
  const [fixedItems, setFixedItems] = useState<string[]>([])

  const runCheck = async () => {
    setLoading(true)
    setError(null)
    const result = await callAIAgent(
      'Run a comprehensive compliance check on all current affiliate content. Check for FTC compliance, German advertising law (UWG), platform-specific rules for Instagram and TikTok, affiliate disclosure requirements, health claim validation, and disclaimer presence. Provide fix suggestions for any issues found.',
      '69a2f935906a4d3bc28cc469'
    )
    setLoading(false)
    if (result.success) {
      const d = result?.response?.result
      setComplianceData({
        overall_status: d?.overall_status ?? '',
        issues_found: d?.issues_found ?? '',
        fix_suggestions: d?.fix_suggestions ?? '',
        corrected_content: d?.corrected_content ?? '',
        disclaimer_check: d?.disclaimer_check ?? '',
        platform_compliance: d?.platform_compliance ?? '',
      })
    } else {
      setError(result?.error ?? 'Compliance check failed')
    }
  }

  const handleFix = (id: string) => {
    setFixedItems(prev => [...prev, id])
  }

  const issues = showSample ? SAMPLE_ISSUES : []
  const criticalCount = issues.filter(i => i.severity === 'critical' && !fixedItems.includes(i.id)).length
  const warningCount = issues.filter(i => i.severity === 'warning' && !fixedItems.includes(i.id)).length

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl tracking-[-0.02em] text-[hsl(0,0%,92%)]">Compliance Center</h2>
          <p className="text-sm text-[hsl(0,0%,55%)] mt-1">FTC, UWG, and platform compliance monitoring</p>
        </div>
        <Button onClick={runCheck} disabled={loading} className="rounded-none bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white">
          {loading ? <><FiLoader className="animate-spin mr-2" size={14} /> Checking...</> : <><FiShield className="mr-2" size={14} /> Run Compliance Check</>}
        </Button>
      </div>

      {error && <p className="text-sm text-[hsl(0,70%,55%)]">{error}</p>}

      {/* Summary Cards */}
      {showSample && (
        <div className="grid grid-cols-3 gap-4">
          <Card className="rounded-none border-red-500/30 bg-red-500/5">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-semibold text-red-400">{criticalCount}</p>
              <p className="text-[11px] text-red-400/70 uppercase tracking-wider">Critical</p>
            </CardContent>
          </Card>
          <Card className="rounded-none border-yellow-500/30 bg-yellow-500/5">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-semibold text-yellow-400">{warningCount}</p>
              <p className="text-[11px] text-yellow-400/70 uppercase tracking-wider">Warnings</p>
            </CardContent>
          </Card>
          <Card className="rounded-none border-green-500/30 bg-green-500/5">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-semibold text-green-400">{fixedItems.length}</p>
              <p className="text-[11px] text-green-400/70 uppercase tracking-wider">Fixed</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Issues List */}
      <ScrollArea className="h-[450px]">
        <div className="space-y-3">
          {issues.map((issue) => {
            const config = SEVERITY_CONFIG[issue.severity] ?? SEVERITY_CONFIG.info
            const Icon = config.icon
            const isFixed = fixedItems.includes(issue.id)
            return (
              <Card key={issue.id} className={`rounded-none border ${isFixed ? 'border-green-500/30 bg-green-500/5' : config.bgColor}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {isFixed ? <FiCheckCircle size={14} className="text-green-400" /> : <Icon size={14} className={config.color} />}
                      <span className={`text-sm font-medium ${isFixed ? 'text-green-400 line-through' : 'text-[hsl(0,0%,92%)]'}`}>{issue.title}</span>
                    </div>
                    <Badge className="rounded-none text-[10px] bg-[hsl(0,0%,12%)] text-[hsl(0,0%,55%)] border-[hsl(0,0%,18%)]">{issue.asset}</Badge>
                  </div>
                  <p className="text-sm text-[hsl(0,0%,65%)] mb-2">{issue.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)] mb-0.5">Suggested Fix</p>
                      <p className="text-xs text-[hsl(0,0%,75%)]">{issue.fix}</p>
                    </div>
                    {!isFixed && (
                      <Button size="sm" variant="outline" onClick={() => handleFix(issue.id)} className="rounded-none border-[hsl(0,0%,18%)] text-[hsl(0,0%,75%)] ml-4">
                        <FiRefreshCw size={12} className="mr-1" /> Apply Fix
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
          {issues.length === 0 && !complianceData && (
            <div className="py-12 text-center border border-dashed border-[hsl(0,0%,18%)]">
              <FiShield size={32} className="mx-auto text-[hsl(0,0%,25%)] mb-3" />
              <p className="text-sm text-[hsl(0,0%,55%)]">Run a compliance check to scan your content</p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Agent Results */}
      {complianceData && (
        <div className="space-y-4 border-t border-[hsl(0,0%,18%)] pt-6">
          <h3 className="font-serif text-lg text-[hsl(0,0%,92%)]">Compliance Report</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(complianceData).map(([key, val]) => (
              <Card key={key} className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs uppercase tracking-wider text-[hsl(0,0%,55%)]">{key.replace(/_/g, ' ')}</CardTitle>
                </CardHeader>
                <CardContent>{renderMarkdown(val || 'No data')}</CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
