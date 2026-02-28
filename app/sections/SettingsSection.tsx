'use client'

import { useState, useEffect } from 'react'
import { FiZap, FiLoader, FiCheckCircle, FiXCircle } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { useScheduler, cronToHuman, getScheduleLogs, triggerScheduleNow } from '@/lib/scheduler'
import type { ExecutionLog } from '@/lib/scheduler'

interface SettingsProps {
  showSample: boolean
}

const SCHEDULE_NAMES: Record<string, string> = {
  '69a2f94e617524a6e288b9ba': 'Daily Pipeline',
  '69a2f921e6ad17493af399ab': 'Daily Analytics',
}

export default function SettingsSection({ showSample }: SettingsProps) {
  const { schedules, loading, error, fetchSchedules, toggleSchedule } = useScheduler()
  const [logs, setLogs] = useState<Record<string, ExecutionLog[]>>({})
  const [logsLoading, setLogsLoading] = useState<string | null>(null)
  const [triggerLoading, setTriggerLoading] = useState<string | null>(null)
  const [triggerStatus, setTriggerStatus] = useState<string | null>(null)
  const [settings, setSettings] = useState({
    language: 'German',
    region: 'DACH',
    contentStyle: 'Faceless Stock',
    postingFreq: '2',
  })

  useEffect(() => {
    fetchSchedules()
  }, [])

  const loadLogs = async (scheduleId: string) => {
    setLogsLoading(scheduleId)
    const res = await getScheduleLogs(scheduleId, { limit: 10 })
    if (res.success) {
      setLogs(prev => ({ ...prev, [scheduleId]: Array.isArray(res.executions) ? res.executions : [] }))
    }
    setLogsLoading(null)
  }

  const handleTrigger = async (scheduleId: string) => {
    setTriggerLoading(scheduleId)
    setTriggerStatus(null)
    const result = await triggerScheduleNow(scheduleId)
    setTriggerLoading(null)
    if (result.success) {
      setTriggerStatus(`Triggered successfully`)
      await fetchSchedules()
    } else {
      setTriggerStatus(`Trigger failed: ${result.error ?? 'Unknown error'}`)
    }
  }

  const handleToggle = async (schedule: any) => {
    await toggleSchedule(schedule)
    await fetchSchedules()
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="font-serif text-2xl tracking-[-0.02em] text-[hsl(0,0%,92%)]">Settings</h2>
        <p className="text-sm text-[hsl(0,0%,55%)] mt-1">Schedule management and application preferences</p>
      </div>

      {/* Schedule Management */}
      <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
        <CardHeader>
          <CardTitle className="font-serif text-lg text-[hsl(0,0%,92%)]">Schedule Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {loading && <p className="text-sm text-[hsl(0,0%,55%)]"><FiLoader className="inline animate-spin mr-2" size={14} />Loading schedules...</p>}
          {error && <p className="text-sm text-[hsl(0,70%,55%)]">{error}</p>}
          {triggerStatus && <p className="text-sm text-[hsl(0,0%,75%)]">{triggerStatus}</p>}

          {Array.isArray(schedules) && schedules.map((sched) => {
            const schedLogs = logs[sched.id] ?? []
            const name = SCHEDULE_NAMES[sched.agent_id] ?? 'Schedule'
            return (
              <div key={sched.id} className="border border-[hsl(0,0%,18%)] p-5 bg-[hsl(0,0%,6%)]">
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-medium text-[hsl(0,0%,92%)]">{name}</h3>
                      <Badge className={`rounded-none text-[10px] ${sched.is_active ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-[hsl(0,0%,15%)] text-[hsl(0,0%,55%)] border-[hsl(0,0%,25%)]'}`}>
                        {sched.is_active ? 'Active' : 'Paused'}
                      </Badge>
                    </div>
                    <p className="text-xs text-[hsl(0,0%,55%)] mt-1">ID: {sched.id}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button variant="outline" size="sm" onClick={() => handleTrigger(sched.id)} disabled={triggerLoading === sched.id} className="rounded-none border-[hsl(0,0%,18%)] text-[hsl(0,0%,75%)]">
                      {triggerLoading === sched.id ? <FiLoader className="animate-spin mr-1" size={12} /> : <FiZap className="mr-1" size={12} />}
                      Trigger Now
                    </Button>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[hsl(0,0%,55%)]">{sched.is_active ? 'Active' : 'Paused'}</span>
                      <Switch checked={sched.is_active} onCheckedChange={() => handleToggle(sched)} />
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)]">Schedule</p>
                    <p className="text-sm text-[hsl(0,0%,92%)]">{sched.cron_expression ? cronToHuman(sched.cron_expression) : 'Not set'}</p>
                    <p className="text-[10px] text-[hsl(0,0%,40%)] mt-0.5">Cron: {sched.cron_expression ?? 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)]">Timezone</p>
                    <p className="text-sm text-[hsl(0,0%,92%)]">{sched.timezone ?? 'UTC'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)]">Next Run</p>
                    <p className="text-sm text-[hsl(0,0%,92%)]">{sched.next_run_time ? new Date(sched.next_run_time).toLocaleString() : 'N/A'}</p>
                  </div>
                </div>

                {/* Run History */}
                <Separator className="bg-[hsl(0,0%,15%)] mb-3" />
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)]">Run History</p>
                  <Button variant="ghost" size="sm" onClick={() => loadLogs(sched.id)} disabled={logsLoading === sched.id} className="text-[hsl(0,0%,55%)] hover:text-[hsl(0,0%,92%)] text-xs h-6 px-2">
                    {logsLoading === sched.id ? <FiLoader className="animate-spin" size={10} /> : 'Load Logs'}
                  </Button>
                </div>

                {schedLogs.length > 0 ? (
                  <ScrollArea className="h-[160px]">
                    <div className="space-y-1.5">
                      {schedLogs.map((log) => (
                        <div key={log.id} className="flex items-center justify-between text-xs px-3 py-2 bg-[hsl(0,0%,8%)] border border-[hsl(0,0%,15%)]">
                          <span className="text-[hsl(0,0%,55%)]">{log.executed_at ? new Date(log.executed_at).toLocaleString() : '--'}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-[hsl(0,0%,40%)]">Attempt {log.attempt ?? '?'}/{log.max_attempts ?? '?'}</span>
                            <Badge className={`rounded-none text-[10px] ${log.success ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                              {log.success ? <><FiCheckCircle size={10} className="mr-0.5" /> OK</> : <><FiXCircle size={10} className="mr-0.5" /> Fail</>}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                ) : (
                  <p className="text-xs text-[hsl(0,0%,40%)] py-2">No execution logs. Click Load Logs to fetch history.</p>
                )}
              </div>
            )
          })}

          {(!Array.isArray(schedules) || schedules.length === 0) && !loading && (
            <p className="text-sm text-[hsl(0,0%,40%)]">No schedules found.</p>
          )}
        </CardContent>
      </Card>

      {/* General Settings */}
      <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
        <CardHeader>
          <CardTitle className="font-serif text-lg text-[hsl(0,0%,92%)]">General Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-[hsl(0,0%,55%)]">Language</Label>
              <div className="flex gap-2 mt-2">
                {['German', 'English'].map((lang) => (
                  <button key={lang} onClick={() => setSettings(prev => ({ ...prev, language: lang }))} className={`px-4 py-2 border text-sm ${settings.language === lang ? 'border-[hsl(0,70%,55%)] bg-[hsl(0,70%,55%)]/10 text-[hsl(0,70%,55%)]' : 'border-[hsl(0,0%,18%)] text-[hsl(0,0%,55%)]'}`}>
                    {lang}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-xs text-[hsl(0,0%,55%)]">Target Region</Label>
              <div className="flex gap-2 mt-2">
                {['DACH', 'US/UK', 'Global'].map((r) => (
                  <button key={r} onClick={() => setSettings(prev => ({ ...prev, region: r }))} className={`px-4 py-2 border text-sm ${settings.region === r ? 'border-[hsl(0,70%,55%)] bg-[hsl(0,70%,55%)]/10 text-[hsl(0,70%,55%)]' : 'border-[hsl(0,0%,18%)] text-[hsl(0,0%,55%)]'}`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div>
            <Label className="text-xs text-[hsl(0,0%,55%)]">Content Style</Label>
            <p className="text-sm text-[hsl(0,0%,75%)] mt-1">{settings.contentStyle}</p>
          </div>
          <div>
            <Label className="text-xs text-[hsl(0,0%,55%)]">Default Posting Frequency</Label>
            <p className="text-sm text-[hsl(0,0%,75%)] mt-1">{settings.postingFreq} posts/day</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
