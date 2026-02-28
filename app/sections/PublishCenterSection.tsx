'use client'

import { useState } from 'react'
import { FiSend, FiInstagram, FiLoader, FiCopy, FiCheck, FiClock, FiCheckCircle } from 'react-icons/fi'
import { BiLogoTiktok } from 'react-icons/bi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { callAIAgent } from '@/lib/aiAgent'

interface PublishCenterProps {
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

const SAMPLE_QUEUE = [
  { id: '1', title: 'Pain Point Hook - Variant A', platform: 'instagram', time: '10:00 CET', status: 'ready' },
  { id: '2', title: 'Pain Point Hook - Variant A', platform: 'tiktok', time: '10:15 CET', status: 'ready' },
  { id: '3', title: 'Social Proof - Variant B', platform: 'instagram', time: '14:00 CET', status: 'pending' },
  { id: '4', title: 'Social Proof - Variant B', platform: 'tiktok', time: '14:15 CET', status: 'pending' },
]

const SAMPLE_HISTORY = [
  { id: '1', title: 'How-To Guide - Variant C', platform: 'instagram', posted: '2 hours ago', views: '2.3K' },
  { id: '2', title: 'How-To Guide - Variant C', platform: 'tiktok', posted: '2 hours ago', views: '5.1K' },
  { id: '3', title: 'Myth Buster - Variant A', platform: 'instagram', posted: 'Yesterday', views: '8.7K' },
]

export default function PublishCenterSection({ showSample }: PublishCenterProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [publishData, setPublishData] = useState<Record<string, string> | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const schedulePublishing = async () => {
    setLoading(true)
    setError(null)
    const result = await callAIAgent(
      'Create a posting schedule and publishing checklist for today\'s content. Include Instagram Reels format specs, TikTok format specs, optimal posting times for DACH region, cross-posting strategy, and a step-by-step posting assist checklist.',
      '69a2f92167fffbc37f7650c5'
    )
    setLoading(false)
    if (result.success) {
      const d = result?.response?.result
      setPublishData({
        posting_schedule: d?.posting_schedule ?? '',
        instagram_format: d?.instagram_format ?? '',
        tiktok_format: d?.tiktok_format ?? '',
        posting_checklist: d?.posting_checklist ?? '',
        cross_post_strategy: d?.cross_post_strategy ?? '',
        status: d?.status ?? '',
      })
    } else {
      setError(result?.error ?? 'Failed to schedule')
    }
  }

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl tracking-[-0.02em] text-[hsl(0,0%,92%)]">Publish Center</h2>
          <p className="text-sm text-[hsl(0,0%,55%)] mt-1">Schedule and publish content across platforms</p>
        </div>
        <Button onClick={schedulePublishing} disabled={loading} className="rounded-none bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white">
          {loading ? <><FiLoader className="animate-spin mr-2" size={14} /> Scheduling...</> : <><FiSend className="mr-2" size={14} /> Schedule Publishing</>}
        </Button>
      </div>

      {error && <p className="text-sm text-[hsl(0,70%,55%)]">{error}</p>}

      {/* Platform Status */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
          <CardContent className="p-4 flex items-center gap-3">
            <FiInstagram size={20} className="text-pink-400" />
            <div>
              <p className="text-sm font-medium text-[hsl(0,0%,92%)]">Instagram</p>
              <p className="text-[11px] text-[hsl(0,0%,55%)]">Posting Assist Mode</p>
            </div>
            <Badge className="rounded-none ml-auto bg-blue-500/10 text-blue-400 border-blue-500/30 text-[10px]">Manual</Badge>
          </CardContent>
        </Card>
        <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
          <CardContent className="p-4 flex items-center gap-3">
            <BiLogoTiktok size={20} className="text-[hsl(0,0%,92%)]" />
            <div>
              <p className="text-sm font-medium text-[hsl(0,0%,92%)]">TikTok</p>
              <p className="text-[11px] text-[hsl(0,0%,55%)]">Posting Assist Mode</p>
            </div>
            <Badge className="rounded-none ml-auto bg-blue-500/10 text-blue-400 border-blue-500/30 text-[10px]">Manual</Badge>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scheduled Queue */}
        <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
          <CardHeader><CardTitle className="font-serif text-base text-[hsl(0,0%,92%)]">Scheduled Queue</CardTitle></CardHeader>
          <CardContent>
            <ScrollArea className="h-[350px]">
              {showSample ? (
                <div className="space-y-3">
                  {SAMPLE_QUEUE.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 border border-[hsl(0,0%,15%)] bg-[hsl(0,0%,6%)]">
                      <div className="flex items-center gap-3">
                        {item.platform === 'instagram' ? <FiInstagram size={14} className="text-pink-400" /> : <BiLogoTiktok size={14} className="text-[hsl(0,0%,92%)]" />}
                        <div>
                          <p className="text-sm text-[hsl(0,0%,92%)]">{item.title}</p>
                          <div className="flex items-center gap-2 text-[11px] text-[hsl(0,0%,55%)]">
                            <FiClock size={10} /> {item.time}
                          </div>
                        </div>
                      </div>
                      <Badge className={`rounded-none text-[10px] ${item.status === 'ready' ? 'bg-green-500/10 text-green-400' : 'bg-[hsl(0,0%,15%)] text-[hsl(0,0%,55%)]'}`}>{item.status}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <FiClock size={24} className="mx-auto text-[hsl(0,0%,25%)] mb-2" />
                  <p className="text-sm text-[hsl(0,0%,40%)]">No posts scheduled</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Published History */}
        <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
          <CardHeader><CardTitle className="font-serif text-base text-[hsl(0,0%,92%)]">Published History</CardTitle></CardHeader>
          <CardContent>
            <ScrollArea className="h-[350px]">
              {showSample ? (
                <div className="space-y-3">
                  {SAMPLE_HISTORY.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 border border-[hsl(0,0%,15%)] bg-[hsl(0,0%,6%)]">
                      <div className="flex items-center gap-3">
                        {item.platform === 'instagram' ? <FiInstagram size={14} className="text-pink-400" /> : <BiLogoTiktok size={14} className="text-[hsl(0,0%,92%)]" />}
                        <div>
                          <p className="text-sm text-[hsl(0,0%,92%)]">{item.title}</p>
                          <p className="text-[11px] text-[hsl(0,0%,55%)]">{item.posted}</p>
                        </div>
                      </div>
                      <span className="text-xs text-[hsl(0,0%,75%)]">{item.views} views</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <FiCheckCircle size={24} className="mx-auto text-[hsl(0,0%,25%)] mb-2" />
                  <p className="text-sm text-[hsl(0,0%,40%)]">No published content yet</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Publish Data from Agent */}
      {publishData && (
        <div className="space-y-4">
          <Separator className="bg-[hsl(0,0%,15%)]" />
          <h3 className="font-serif text-lg text-[hsl(0,0%,92%)]">Publishing Plan</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(publishData).map(([key, val]) => (
              <Card key={key} className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xs uppercase tracking-wider text-[hsl(0,0%,55%)]">{key.replace(/_/g, ' ')}</CardTitle>
                    <button onClick={() => handleCopy(val, key)} className="text-[hsl(0,0%,55%)] hover:text-[hsl(0,0%,92%)]">
                      {copiedId === key ? <FiCheck size={12} /> : <FiCopy size={12} />}
                    </button>
                  </div>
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
