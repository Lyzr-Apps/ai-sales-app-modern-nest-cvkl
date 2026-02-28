'use client'

import { useState } from 'react'
import { FiCalendar, FiLoader, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { callAIAgent } from '@/lib/aiAgent'

interface ContentCalendarProps {
  showSample: boolean
}

const SAMPLE_DAYS = [
  { day: 3, angle: 'Pain Point', status: 'published' },
  { day: 5, angle: 'Social Proof', status: 'published' },
  { day: 7, angle: 'How-To', status: 'published' },
  { day: 8, angle: 'Myth Bust', status: 'published' },
  { day: 10, angle: 'Comparison', status: 'scheduled' },
  { day: 12, angle: 'Urgency', status: 'scheduled' },
  { day: 14, angle: 'Testimonial', status: 'scheduled' },
  { day: 16, angle: 'Behind Scenes', status: 'draft' },
  { day: 18, angle: 'Problem/Sol', status: 'draft' },
  { day: 20, angle: 'List Format', status: 'planned' },
  { day: 22, angle: 'Controversy', status: 'planned' },
  { day: 24, angle: 'Tutorial', status: 'planned' },
  { day: 26, angle: 'Before/After', status: 'planned' },
  { day: 28, angle: 'Fear of Missing', status: 'planned' },
]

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

const STATUS_COLORS: Record<string, string> = {
  published: 'bg-green-400',
  scheduled: 'bg-blue-400',
  draft: 'bg-yellow-400',
  planned: 'bg-[hsl(0,0%,40%)]',
}

export default function ContentCalendarSection({ showSample }: ContentCalendarProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [calendarData, setCalendarData] = useState<Record<string, string> | null>(null)
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [monthLabel] = useState('March 2026')

  const generatePlan = async () => {
    setLoading(true)
    setError(null)
    const result = await callAIAgent(
      'Create a 30-day content calendar for an affiliate supplement product targeting health-conscious adults in the DACH region. Include daily content angles, themes, and posting schedule for Instagram Reels and TikTok.',
      '69a2f8e6944ebcd883b3b371'
    )
    setLoading(false)
    if (result.success) {
      const d = result?.response?.result
      setCalendarData({
        calendar_overview: d?.calendar_overview ?? '',
        daily_brief: d?.daily_brief ?? '',
        content_themes: d?.content_themes ?? '',
        format_rotation: d?.format_rotation ?? '',
        ab_test_plan: d?.ab_test_plan ?? '',
        weekly_focus: d?.weekly_focus ?? '',
      })
    } else {
      setError(result?.error ?? 'Failed to generate plan')
    }
  }

  const days = Array.from({ length: 30 }, (_, i) => i + 1)
  const sampleMap = showSample ? Object.fromEntries(SAMPLE_DAYS.map(d => [d.day, d])) : {}

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl tracking-[-0.02em] text-[hsl(0,0%,92%)]">Content Calendar</h2>
          <p className="text-sm text-[hsl(0,0%,55%)] mt-1">Plan and schedule your content pipeline</p>
        </div>
        <Button onClick={generatePlan} disabled={loading} className="rounded-none bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white">
          {loading ? <><FiLoader className="animate-spin mr-2" size={14} /> Generating...</> : <><FiCalendar className="mr-2" size={14} /> Generate Content Plan</>}
        </Button>
      </div>

      {error && <p className="text-sm text-[hsl(0,70%,55%)]">{error}</p>}

      <div className="flex gap-6">
        {/* Calendar Grid */}
        <div className="flex-1">
          <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <button className="text-[hsl(0,0%,55%)] hover:text-[hsl(0,0%,92%)]"><FiChevronLeft size={16} /></button>
                <CardTitle className="font-serif text-base text-[hsl(0,0%,92%)]">{monthLabel}</CardTitle>
                <button className="text-[hsl(0,0%,55%)] hover:text-[hsl(0,0%,92%)]"><FiChevronRight size={16} /></button>
              </div>
              <div className="grid grid-cols-7 gap-1 mt-3">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                  <div key={d} className="text-[10px] text-center text-[hsl(0,0%,40%)] uppercase tracking-wider py-1">{d}</div>
                ))}
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1">
                {/* Offset for starting day */}
                {Array.from({ length: 6 }, (_, i) => <div key={`empty-${i}`} />)}
                {days.map((d) => {
                  const info = sampleMap[d]
                  const isSelected = selectedDay === d
                  return (
                    <button
                      key={d}
                      onClick={() => setSelectedDay(d === selectedDay ? null : d)}
                      className={`h-16 p-1 border text-left transition-colors ${isSelected ? 'border-[hsl(0,70%,55%)] bg-[hsl(0,70%,55%)]/10' : 'border-[hsl(0,0%,15%)] hover:border-[hsl(0,0%,25%)]'} ${info ? 'bg-[hsl(0,0%,10%)]' : ''}`}
                    >
                      <span className="text-[11px] text-[hsl(0,0%,55%)]">{d}</span>
                      {info && (
                        <div className="mt-1">
                          <div className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[info.status] ?? 'bg-gray-400'} mb-0.5`} />
                          <span className="text-[8px] text-[hsl(0,0%,75%)] leading-tight block truncate">{info.angle}</span>
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
              {/* Legend */}
              <div className="flex items-center gap-4 mt-4 pt-3 border-t border-[hsl(0,0%,15%)]">
                {Object.entries(STATUS_COLORS).map(([status, color]) => (
                  <div key={status} className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${color}`} />
                    <span className="text-[10px] text-[hsl(0,0%,55%)] capitalize">{status}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Side Panel */}
        <div className="w-80">
          <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)] sticky top-4">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="font-serif text-sm text-[hsl(0,0%,92%)]">
                  {selectedDay ? `Day ${selectedDay}` : 'Daily Brief'}
                </CardTitle>
                {selectedDay && <button onClick={() => setSelectedDay(null)} className="text-[hsl(0,0%,55%)]"><FiX size={14} /></button>}
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px]">
                {selectedDay && sampleMap[selectedDay] ? (
                  <div className="space-y-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)]">Content Angle</p>
                      <p className="text-sm text-[hsl(0,0%,92%)]">{sampleMap[selectedDay].angle}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)]">Status</p>
                      <Badge className="rounded-none capitalize text-[10px]">{sampleMap[selectedDay].status}</Badge>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)]">Platform</p>
                      <p className="text-sm text-[hsl(0,0%,75%)]">Instagram Reels + TikTok</p>
                    </div>
                  </div>
                ) : calendarData ? (
                  <div className="space-y-3">
                    {Object.entries(calendarData).map(([key, val]) => (
                      <div key={key}>
                        <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)] mb-1">{key.replace(/_/g, ' ')}</p>
                        {renderMarkdown(val || 'No data')}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[hsl(0,0%,40%)]">
                    {showSample ? 'Select a day to view details' : 'Generate a content plan to see daily briefs'}
                  </p>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
