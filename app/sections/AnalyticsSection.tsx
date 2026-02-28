'use client'

import { useState } from 'react'
import { FiBarChart2, FiLoader, FiTrendingUp, FiEye, FiLink, FiDollarSign, FiAward, FiRefreshCw } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { callAIAgent } from '@/lib/aiAgent'

interface AnalyticsProps {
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

const SAMPLE_METRICS = [
  { label: 'Total Views', value: '124.5K', change: '+18%', icon: FiEye },
  { label: 'Engagement Rate', value: '6.2%', change: '+0.8%', icon: FiTrendingUp },
  { label: 'Link Clicks', value: '3,847', change: '+12%', icon: FiLink },
  { label: 'Conversions', value: '89', change: '+15%', icon: FiDollarSign },
  { label: 'Revenue', value: '$4,230', change: '+22%', icon: FiDollarSign },
]

const SAMPLE_TOP = [
  { title: 'Why 93% of People Fail', views: '45.2K', eng: '8.1%', clicks: 892 },
  { title: 'The #1 Secret Nobody Tells', views: '32.8K', eng: '7.4%', clicks: 651 },
  { title: 'Stop Doing This Now', views: '18.1K', eng: '6.9%', clicks: 423 },
  { title: 'I Tried Every Product...', views: '15.6K', eng: '5.8%', clicks: 312 },
  { title: 'Before vs After: Real Results', views: '12.8K', eng: '5.2%', clicks: 289 },
]

const SAMPLE_BARS = [
  { label: 'Mon', value: 85 },
  { label: 'Tue', value: 62 },
  { label: 'Wed', value: 91 },
  { label: 'Thu', value: 78 },
  { label: 'Fri', value: 100 },
  { label: 'Sat', value: 55 },
  { label: 'Sun', value: 45 },
]

export default function AnalyticsSection({ showSample }: AnalyticsProps) {
  const [analyticsLoading, setAnalyticsLoading] = useState(false)
  const [optimizeLoading, setOptimizeLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analyticsData, setAnalyticsData] = useState<Record<string, string> | null>(null)
  const [optimizeData, setOptimizeData] = useState<Record<string, string> | null>(null)

  const analyzePerformance = async () => {
    setAnalyticsLoading(true)
    setError(null)
    const result = await callAIAgent(
      'Analyze performance of our affiliate content over the last 7 days. Include views summary, engagement metrics, conversion data, revenue report, identify top performers, provide trend analysis and actionable recommendations.',
      '69a2f921e6ad17493af399ab'
    )
    setAnalyticsLoading(false)
    if (result.success) {
      const d = result?.response?.result
      setAnalyticsData({
        views_summary: d?.views_summary ?? '',
        engagement_metrics: d?.engagement_metrics ?? '',
        conversion_data: d?.conversion_data ?? '',
        revenue_report: d?.revenue_report ?? '',
        top_performers: d?.top_performers ?? '',
        trend_analysis: d?.trend_analysis ?? '',
        recommendations: d?.recommendations ?? '',
      })
    } else {
      setError(result?.error ?? 'Analysis failed')
    }
  }

  const generateOptimization = async () => {
    setOptimizeLoading(true)
    setError(null)
    const result = await callAIAgent(
      'Generate an optimization report based on current performance data. Identify winning patterns, provide optimization recommendations, suggest A/B test hypotheses, flag stale content, and propose new content angles.',
      '69a2f9227dae55a11f83a1b4'
    )
    setOptimizeLoading(false)
    if (result.success) {
      const d = result?.response?.result
      setOptimizeData({
        winning_patterns: d?.winning_patterns ?? '',
        optimization_recommendations: d?.optimization_recommendations ?? '',
        ab_test_hypotheses: d?.ab_test_hypotheses ?? '',
        strategy_updates: d?.strategy_updates ?? '',
        stale_content_flags: d?.stale_content_flags ?? '',
        new_angle_suggestions: d?.new_angle_suggestions ?? '',
      })
    } else {
      setError(result?.error ?? 'Optimization report failed')
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl tracking-[-0.02em] text-[hsl(0,0%,92%)]">Analytics</h2>
          <p className="text-sm text-[hsl(0,0%,55%)] mt-1">Performance metrics and optimization insights</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={analyzePerformance} disabled={analyticsLoading} className="rounded-none bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white">
            {analyticsLoading ? <><FiLoader className="animate-spin mr-2" size={14} /> Analyzing...</> : <><FiBarChart2 className="mr-2" size={14} /> Analyze Performance</>}
          </Button>
          <Button onClick={generateOptimization} disabled={optimizeLoading} variant="outline" className="rounded-none border-[hsl(0,0%,18%)] text-[hsl(0,0%,75%)]">
            {optimizeLoading ? <><FiLoader className="animate-spin mr-2" size={14} /> Generating...</> : <><FiRefreshCw className="mr-2" size={14} /> Optimization Report</>}
          </Button>
        </div>
      </div>

      {error && <p className="text-sm text-[hsl(0,70%,55%)]">{error}</p>}

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {(showSample ? SAMPLE_METRICS : SAMPLE_METRICS.map(m => ({ ...m, value: '--', change: '--' }))).map((m) => {
          const Icon = m.icon
          return (
            <Card key={m.label} className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
              <CardContent className="p-4">
                <Icon size={14} className="text-[hsl(0,0%,55%)] mb-2" />
                <p className="text-xl font-semibold tracking-[-0.02em] text-[hsl(0,0%,92%)]">{m.value}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[11px] text-[hsl(0,0%,55%)]">{m.label}</span>
                  {m.change !== '--' && <span className="text-[10px] text-green-400">{m.change}</span>}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Bars */}
        <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
          <CardHeader><CardTitle className="font-serif text-base text-[hsl(0,0%,92%)]">Weekly Views Trend</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-3 h-40">
              {(showSample ? SAMPLE_BARS : SAMPLE_BARS.map(b => ({ ...b, value: 10 }))).map((bar) => (
                <div key={bar.label} className="flex-1 flex flex-col items-center">
                  <div className="w-full bg-[hsl(0,70%,55%)]/20 relative" style={{ height: `${bar.value}%` }}>
                    <div className="absolute inset-0 bg-[hsl(0,70%,55%)]/60" />
                  </div>
                  <span className="text-[10px] text-[hsl(0,0%,55%)] mt-1">{bar.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Performers */}
        <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
          <CardHeader><CardTitle className="font-serif text-base text-[hsl(0,0%,92%)]">Top Performers</CardTitle></CardHeader>
          <CardContent>
            <ScrollArea className="h-[200px]">
              {showSample ? (
                <div className="space-y-3">
                  {SAMPLE_TOP.map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-[hsl(0,0%,15%)] last:border-0">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-[hsl(0,0%,40%)] w-4">#{i + 1}</span>
                        <div>
                          <p className="text-sm text-[hsl(0,0%,92%)]">{item.title}</p>
                          <p className="text-[11px] text-[hsl(0,0%,55%)]">{item.views} views | {item.eng} eng</p>
                        </div>
                      </div>
                      <span className="text-xs text-[hsl(0,0%,75%)]">{item.clicks} clicks</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center"><p className="text-sm text-[hsl(0,0%,40%)]">No performance data yet</p></div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Agent Results */}
      {analyticsData && (
        <div className="space-y-4 border-t border-[hsl(0,0%,18%)] pt-6">
          <h3 className="font-serif text-lg text-[hsl(0,0%,92%)]">Performance Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(analyticsData).map(([key, val]) => (
              <Card key={key} className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
                <CardHeader className="pb-2"><CardTitle className="text-xs uppercase tracking-wider text-[hsl(0,0%,55%)]">{key.replace(/_/g, ' ')}</CardTitle></CardHeader>
                <CardContent>{renderMarkdown(val || 'No data')}</CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Optimization Agent Results */}
      {optimizeData && (
        <div className="space-y-4 border-t border-[hsl(0,0%,18%)] pt-6">
          <h3 className="font-serif text-lg text-[hsl(0,0%,92%)]">Optimization Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(optimizeData).map(([key, val]) => (
              <Card key={key} className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
                <CardHeader className="pb-2"><CardTitle className="text-xs uppercase tracking-wider text-[hsl(0,0%,55%)]">{key.replace(/_/g, ' ')}</CardTitle></CardHeader>
                <CardContent>{renderMarkdown(val || 'No data')}</CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
