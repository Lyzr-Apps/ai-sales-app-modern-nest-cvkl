'use client'

import { useState } from 'react'
import { FiLayers, FiLoader, FiAward } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { callAIAgent } from '@/lib/aiAgent'

interface ExperimentsProps {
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

const SAMPLE_BACKLOG = [
  { id: '1', hypothesis: 'Question hooks outperform statement hooks', variable: 'Hook Type', variants: ['Question', 'Statement'], status: 'backlog' },
  { id: '2', hypothesis: 'Posting at 10am CET gets more engagement than 2pm', variable: 'Posting Time', variants: ['10:00', '14:00'], status: 'backlog' },
]
const SAMPLE_RUNNING = [
  { id: '3', hypothesis: 'Fear-based CTAs drive more clicks than benefit-based', variable: 'CTA Style', variants: ['Fear', 'Benefit'], status: 'running', progress: 65, metrics: { fear: '4.2%', benefit: '3.1%' } },
]
const SAMPLE_COMPLETED = [
  { id: '4', hypothesis: 'Short scripts (<30s) outperform long (>45s)', variable: 'Video Length', variants: ['Short', 'Long'], status: 'completed', winner: 'Short', metrics: { short: '7.1%', long: '4.8%' } },
]

type Experiment = {
  id: string
  hypothesis: string
  variable: string
  variants: string[]
  status: string
  progress?: number
  winner?: string
  metrics?: Record<string, string>
}

export default function ExperimentsSection({ showSample }: ExperimentsProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [optimizationData, setOptimizationData] = useState<Record<string, string> | null>(null)

  const generateExperiments = async () => {
    setLoading(true)
    setError(null)
    const result = await callAIAgent(
      'Analyze current content performance and generate A/B test hypotheses. Identify winning patterns, suggest optimization recommendations, flag stale content, and propose new angle suggestions for affiliate supplement content targeting DACH.',
      '69a2f9227dae55a11f83a1b4'
    )
    setLoading(false)
    if (result.success) {
      const d = result?.response?.result
      setOptimizationData({
        winning_patterns: d?.winning_patterns ?? '',
        optimization_recommendations: d?.optimization_recommendations ?? '',
        ab_test_hypotheses: d?.ab_test_hypotheses ?? '',
        strategy_updates: d?.strategy_updates ?? '',
        stale_content_flags: d?.stale_content_flags ?? '',
        new_angle_suggestions: d?.new_angle_suggestions ?? '',
      })
    } else {
      setError(result?.error ?? 'Failed to generate experiments')
    }
  }

  const renderExperimentCard = (exp: Experiment) => (
    <Card key={exp.id} className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)] mb-3">
      <CardContent className="p-4">
        <p className="text-sm text-[hsl(0,0%,92%)] mb-2">{exp.hypothesis}</p>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] text-[hsl(0,0%,55%)] uppercase tracking-wider">Variable:</span>
          <span className="text-xs text-[hsl(0,0%,75%)]">{exp.variable}</span>
        </div>
        <div className="flex gap-2 mb-2">
          {Array.isArray(exp.variants) && exp.variants.map((v) => (
            <Badge key={v} className={`rounded-none text-[10px] ${exp.winner === v ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-[hsl(0,0%,12%)] text-[hsl(0,0%,75%)] border-[hsl(0,0%,18%)]'}`}>
              {exp.winner === v && <FiAward size={10} className="mr-1" />}{v}
              {exp.metrics && exp.metrics[v.toLowerCase()] ? ` (${exp.metrics[v.toLowerCase()]})` : ''}
            </Badge>
          ))}
        </div>
        {exp.progress !== undefined && (
          <div className="mt-2">
            <div className="flex items-center justify-between text-[10px] text-[hsl(0,0%,55%)] mb-1">
              <span>Progress</span><span>{exp.progress}%</span>
            </div>
            <div className="w-full h-1 bg-[hsl(0,0%,15%)]">
              <div className="h-1 bg-[hsl(0,70%,55%)]" style={{ width: `${exp.progress}%` }} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )

  const columns = [
    { title: 'Backlog', items: showSample ? SAMPLE_BACKLOG : [], color: 'text-[hsl(0,0%,55%)]' },
    { title: 'Running', items: showSample ? SAMPLE_RUNNING : [], color: 'text-blue-400' },
    { title: 'Completed', items: showSample ? SAMPLE_COMPLETED : [], color: 'text-green-400' },
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl tracking-[-0.02em] text-[hsl(0,0%,92%)]">Experiments</h2>
          <p className="text-sm text-[hsl(0,0%,55%)] mt-1">A/B test hypotheses and optimization insights</p>
        </div>
        <Button onClick={generateExperiments} disabled={loading} className="rounded-none bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white">
          {loading ? <><FiLoader className="animate-spin mr-2" size={14} /> Generating...</> : <><FiLayers className="mr-2" size={14} /> Generate Experiments</>}
        </Button>
      </div>

      {error && <p className="text-sm text-[hsl(0,70%,55%)]">{error}</p>}

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {columns.map((col) => (
          <div key={col.title}>
            <div className="flex items-center justify-between mb-3">
              <h3 className={`text-sm font-medium ${col.color}`}>{col.title}</h3>
              <Badge className="rounded-none bg-[hsl(0,0%,12%)] text-[hsl(0,0%,55%)] border-[hsl(0,0%,18%)] text-[10px]">{col.items.length}</Badge>
            </div>
            <ScrollArea className="h-[400px]">
              {col.items.length > 0 ? (
                col.items.map((exp) => renderExperimentCard(exp))
              ) : (
                <div className="py-8 text-center border border-dashed border-[hsl(0,0%,18%)]">
                  <p className="text-xs text-[hsl(0,0%,40%)]">No experiments</p>
                </div>
              )}
            </ScrollArea>
          </div>
        ))}
      </div>

      {/* Optimization Data from Agent */}
      {optimizationData && (
        <div className="space-y-4 border-t border-[hsl(0,0%,18%)] pt-6">
          <h3 className="font-serif text-lg text-[hsl(0,0%,92%)]">Optimization Report</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(optimizationData).map(([key, val]) => (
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
