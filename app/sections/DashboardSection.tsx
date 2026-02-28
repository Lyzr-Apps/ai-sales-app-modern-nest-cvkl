'use client'

import { useState, useEffect } from 'react'
import { FiPlay, FiEye, FiTrendingUp, FiLink, FiDollarSign, FiPercent, FiActivity, FiCheckCircle, FiClock, FiAlertCircle, FiZap } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { callAIAgent } from '@/lib/aiAgent'
import { useScheduler, cronToHuman, triggerScheduleNow, getScheduleLogs } from '@/lib/scheduler'
import type { ExecutionLog } from '@/lib/scheduler'

interface DashboardProps {
  showSample: boolean
}

const PIPELINE_STEPS = ['Product', 'Trends', 'Scripts', 'Videos', 'Published']

const SAMPLE_KPIS = [
  { label: 'Total Views 7d', value: '124.5K', trend: '+18%', icon: FiEye, up: true },
  { label: 'Avg Engagement', value: '6.2%', trend: '+0.8%', icon: FiTrendingUp, up: true },
  { label: 'Link Clicks', value: '3,847', trend: '+12%', icon: FiLink, up: true },
  { label: 'Sales', value: '89', trend: '+5', icon: FiDollarSign, up: true },
  { label: 'Revenue', value: '$4,230', trend: '+22%', icon: FiDollarSign, up: true },
  { label: 'ROI', value: '340%', trend: '+15%', icon: FiPercent, up: true },
]

const EMPTY_KPIS = [
  { label: 'Total Views 7d', value: '--', trend: '--', icon: FiEye, up: false },
  { label: 'Avg Engagement', value: '--', trend: '--', icon: FiTrendingUp, up: false },
  { label: 'Link Clicks', value: '--', trend: '--', icon: FiLink, up: false },
  { label: 'Sales', value: '--', trend: '--', icon: FiDollarSign, up: false },
  { label: 'Revenue', value: '--', trend: '--', icon: FiDollarSign, up: false },
  { label: 'ROI', value: '--', trend: '--', icon: FiPercent, up: false },
]

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1 text-[hsl(0,0%,92%)]">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1 text-[hsl(0,0%,92%)]">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1 text-[hsl(0,0%,92%)]">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-[hsl(0,0%,75%)]">{line.slice(2)}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-[hsl(0,0%,75%)]">{line.replace(/^\d+\.\s/, '')}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-[hsl(0,0%,75%)]">{line}</p>
      })}
    </div>
  )
}

export default function DashboardSection({ showSample }: DashboardProps) {
  const [pipelineLoading, setPipelineLoading] = useState(false)
  const [pipelineResult, setPipelineResult] = useState<Record<string, string> | null>(null)
  const [pipelineError, setPipelineError] = useState<string | null>(null)
  const [activeStep, setActiveStep] = useState(-1)
  const [logs, setLogs] = useState<ExecutionLog[]>([])
  const { schedules, loading: schedLoading, fetchSchedules, toggleSchedule } = useScheduler()

  useEffect(() => {
    fetchSchedules()
  }, [])

  const loadLogs = async (scheduleId: string) => {
    const res = await getScheduleLogs(scheduleId, { limit: 5 })
    if (res.success) setLogs(Array.isArray(res.executions) ? res.executions : [])
  }

  useEffect(() => {
    if (schedules.length > 0) {
      loadLogs(schedules[0]?.id)
    }
  }, [schedules])

  const runPipeline = async () => {
    setPipelineLoading(true)
    setPipelineError(null)
    setActiveStep(0)
    const result = await callAIAgent(
      'Run the complete daily content pipeline for today. Check product brief, fetch trends, analyze viral patterns, create daily brief, generate 3 script variants, check compliance, produce video specs, and schedule publishing.',
      '69a2f94e617524a6e288b9ba'
    )
    setPipelineLoading(false)
    if (result.success) {
      const data = result?.response?.result
      setPipelineResult({
        pipeline_status: data?.pipeline_status ?? 'Unknown',
        current_step: data?.current_step ?? '',
        completed_steps: data?.completed_steps ?? '',
        artifacts_produced: data?.artifacts_produced ?? '',
        issues_encountered: data?.issues_encountered ?? '',
        next_actions: data?.next_actions ?? '',
        summary: data?.summary ?? '',
      })
      setActiveStep(4)
    } else {
      setPipelineError(result?.error ?? 'Pipeline failed')
    }
  }

  const kpis = showSample ? SAMPLE_KPIS : EMPTY_KPIS

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="font-serif text-2xl tracking-[-0.02em] text-[hsl(0,0%,92%)]">Dashboard</h2>
        <p className="text-sm text-[hsl(0,0%,55%)] mt-1">Content pipeline overview and performance metrics</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <Card key={kpi.label} className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Icon size={14} className="text-[hsl(0,0%,55%)]" />
                  {kpi.up && kpi.trend !== '--' && (
                    <span className="text-[10px] text-green-400">{kpi.trend}</span>
                  )}
                </div>
                <p className="text-xl font-semibold tracking-[-0.02em] text-[hsl(0,0%,92%)]">{kpi.value}</p>
                <p className="text-[11px] text-[hsl(0,0%,55%)] mt-0.5">{kpi.label}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Pipeline Stepper */}
      <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="font-serif text-lg tracking-[-0.02em] text-[hsl(0,0%,92%)]">Pipeline Status</CardTitle>
            <Button onClick={runPipeline} disabled={pipelineLoading} className="rounded-none bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white">
              {pipelineLoading ? (
                <><FiActivity className="mr-2 animate-spin" size={14} /> Running...</>
              ) : (
                <><FiPlay className="mr-2" size={14} /> Run Daily Pipeline</>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-6">
            {PIPELINE_STEPS.map((step, idx) => {
              const isComplete = idx < activeStep || (showSample && idx < 3)
              const isCurrent = idx === activeStep || (showSample && idx === 3)
              return (
                <div key={step} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 flex items-center justify-center border ${isComplete ? 'bg-green-500/20 border-green-500 text-green-400' : isCurrent ? 'bg-[hsl(0,70%,55%)]/20 border-[hsl(0,70%,55%)] text-[hsl(0,70%,55%)]' : 'border-[hsl(0,0%,25%)] text-[hsl(0,0%,40%)]'}`}>
                      {isComplete ? <FiCheckCircle size={14} /> : isCurrent ? <FiActivity size={14} className="animate-pulse" /> : <FiClock size={14} />}
                    </div>
                    <span className={`text-[11px] mt-1.5 ${isComplete ? 'text-green-400' : isCurrent ? 'text-[hsl(0,70%,55%)]' : 'text-[hsl(0,0%,40%)]'}`}>{step}</span>
                  </div>
                  {idx < PIPELINE_STEPS.length - 1 && (
                    <div className={`flex-1 h-[1px] mx-2 ${isComplete ? 'bg-green-500/40' : 'bg-[hsl(0,0%,18%)]'}`} />
                  )}
                </div>
              )
            })}
          </div>

          {pipelineError && (
            <div className="p-3 border border-[hsl(0,70%,55%)]/30 bg-[hsl(0,70%,55%)]/5 text-[hsl(0,70%,55%)] text-sm">
              <FiAlertCircle className="inline mr-2" />{pipelineError}
            </div>
          )}

          {pipelineResult && (
            <div className="space-y-3 border-t border-[hsl(0,0%,18%)] pt-4">
              <div className="flex items-center gap-2">
                <Badge className="rounded-none bg-green-500/10 text-green-400 border-green-500/30">{pipelineResult.pipeline_status}</Badge>
                {pipelineResult.current_step && <span className="text-xs text-[hsl(0,0%,55%)]">Step: {pipelineResult.current_step}</span>}
              </div>
              {pipelineResult.summary && renderMarkdown(pipelineResult.summary)}
              {pipelineResult.completed_steps && (
                <div><span className="text-xs font-medium text-[hsl(0,0%,55%)]">Completed:</span>{renderMarkdown(pipelineResult.completed_steps)}</div>
              )}
              {pipelineResult.artifacts_produced && (
                <div><span className="text-xs font-medium text-[hsl(0,0%,55%)]">Artifacts:</span>{renderMarkdown(pipelineResult.artifacts_produced)}</div>
              )}
              {pipelineResult.next_actions && (
                <div><span className="text-xs font-medium text-[hsl(0,0%,55%)]">Next:</span>{renderMarkdown(pipelineResult.next_actions)}</div>
              )}
              {pipelineResult.issues_encountered && pipelineResult.issues_encountered !== 'None' && (
                <div className="p-2 border border-yellow-500/20 bg-yellow-500/5">
                  <span className="text-xs font-medium text-yellow-400">Issues:</span>{renderMarkdown(pipelineResult.issues_encountered)}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Schedule Management */}
      <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
        <CardHeader>
          <CardTitle className="font-serif text-lg tracking-[-0.02em] text-[hsl(0,0%,92%)]">Schedules</CardTitle>
        </CardHeader>
        <CardContent>
          {schedLoading && <p className="text-sm text-[hsl(0,0%,55%)]">Loading schedules...</p>}
          <div className="space-y-4">
            {Array.isArray(schedules) && schedules.map((sched) => (
              <div key={sched.id} className="flex items-center justify-between p-4 border border-[hsl(0,0%,18%)] bg-[hsl(0,0%,6%)]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[hsl(0,0%,92%)]">
                      {sched.agent_id === '69a2f94e617524a6e288b9ba' ? 'Daily Pipeline' : sched.agent_id === '69a2f921e6ad17493af399ab' ? 'Daily Analytics' : 'Schedule'}
                    </span>
                    <Badge className={`rounded-none text-[10px] ${sched.is_active ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-[hsl(0,0%,15%)] text-[hsl(0,0%,55%)] border-[hsl(0,0%,25%)]'}`}>
                      {sched.is_active ? 'Active' : 'Paused'}
                    </Badge>
                  </div>
                  <p className="text-xs text-[hsl(0,0%,55%)]">{sched.cron_expression ? cronToHuman(sched.cron_expression) : 'No schedule'} | {sched.timezone ?? 'UTC'}</p>
                  {sched.next_run_time && <p className="text-[10px] text-[hsl(0,0%,40%)]">Next: {sched.next_run_time}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="outline" size="sm" className="rounded-none border-[hsl(0,0%,18%)] text-[hsl(0,0%,75%)] hover:text-[hsl(0,0%,92%)]" onClick={async () => { await triggerScheduleNow(sched.id); await fetchSchedules() }}>
                    <FiZap size={12} className="mr-1" /> Trigger
                  </Button>
                  <Switch checked={sched.is_active} onCheckedChange={async () => { await toggleSchedule(sched); await fetchSchedules() }} />
                </div>
              </div>
            ))}
            {(!Array.isArray(schedules) || schedules.length === 0) && !schedLoading && (
              <p className="text-sm text-[hsl(0,0%,40%)]">No schedules found.</p>
            )}
          </div>

          {/* Recent Logs */}
          {Array.isArray(logs) && logs.length > 0 && (
            <div className="mt-4 border-t border-[hsl(0,0%,18%)] pt-4">
              <h4 className="text-xs font-medium text-[hsl(0,0%,55%)] mb-2 uppercase tracking-wider">Recent Executions</h4>
              <div className="space-y-2">
                {logs.slice(0, 5).map((log) => (
                  <div key={log.id} className="flex items-center justify-between text-xs px-2 py-1.5 bg-[hsl(0,0%,6%)] border border-[hsl(0,0%,15%)]">
                    <span className="text-[hsl(0,0%,55%)]">{log.executed_at ? new Date(log.executed_at).toLocaleString() : '--'}</span>
                    <Badge className={`rounded-none text-[10px] ${log.success ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                      {log.success ? 'Success' : 'Failed'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sample Videos */}
      {showSample && (
        <div>
          <h3 className="font-serif text-lg tracking-[-0.02em] text-[hsl(0,0%,92%)] mb-4">Recent Videos</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { title: 'Why 93% of People Fail at This', views: '45.2K', status: 'Published' },
              { title: 'The #1 Secret Nobody Tells You', views: '32.8K', status: 'Published' },
              { title: 'Stop Doing This Immediately', views: '18.1K', status: 'Scheduled' },
            ].map((vid, i) => (
              <Card key={i} className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
                <CardContent className="p-4">
                  <div className="h-32 bg-[hsl(0,0%,12%)] mb-3 flex items-center justify-center">
                    <FiPlay size={24} className="text-[hsl(0,0%,30%)]" />
                  </div>
                  <p className="text-sm font-medium text-[hsl(0,0%,92%)] mb-1">{vid.title}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[hsl(0,0%,55%)]">{vid.views} views</span>
                    <Badge className={`rounded-none text-[10px] ${vid.status === 'Published' ? 'bg-green-500/10 text-green-400' : 'bg-blue-500/10 text-blue-400'}`}>{vid.status}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
