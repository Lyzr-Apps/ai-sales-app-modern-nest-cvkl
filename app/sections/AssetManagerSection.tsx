'use client'

import { useState } from 'react'
import { FiFileText, FiFilm, FiType, FiGrid, FiList, FiLoader, FiShield, FiCopy, FiCheck, FiEdit } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { callAIAgent } from '@/lib/aiAgent'

interface AssetManagerProps {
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

const SAMPLE_SCRIPTS = [
  { id: '1', hook: 'Did you know 73% of people are doing this wrong?', variant: 'A', words: 187, compliance: 'pass' },
  { id: '2', hook: 'Stop scrolling if you care about your health...', variant: 'B', words: 203, compliance: 'pass' },
  { id: '3', hook: 'I tested every supplement and only ONE worked', variant: 'C', words: 195, compliance: 'warning' },
]

const SAMPLE_VIDEOS = [
  { id: '1', title: 'Pain Point - Variant A', duration: '0:47', status: 'rendered' },
  { id: '2', title: 'Social Proof - Variant B', duration: '0:52', status: 'rendering' },
  { id: '3', title: 'How-To - Variant A', duration: '0:38', status: 'pending' },
]

export default function AssetManagerSection({ showSample }: AssetManagerProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [scriptLoading, setScriptLoading] = useState(false)
  const [complianceLoading, setComplianceLoading] = useState(false)
  const [scriptResult, setScriptResult] = useState<Record<string, string> | null>(null)
  const [complianceResult, setComplianceResult] = useState<Record<string, string> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const generateScripts = async () => {
    setScriptLoading(true)
    setError(null)
    const result = await callAIAgent(
      'Generate 3 script variants (A/B/C) for a short-form video promoting a health supplement. Include hooks, body, CTA, hashtags, and compliance notes. Target: DACH region, faceless stock style.',
      '69a2f8e6e6ad17493af399a9'
    )
    setScriptLoading(false)
    if (result.success) {
      const d = result?.response?.result
      setScriptResult({
        variant_a: d?.variant_a ?? '',
        variant_b: d?.variant_b ?? '',
        variant_c: d?.variant_c ?? '',
        hooks_summary: d?.hooks_summary ?? '',
        hashtags: d?.hashtags ?? '',
        compliance_notes: d?.compliance_notes ?? '',
      })
    } else {
      setError(result?.error ?? 'Script generation failed')
    }
  }

  const checkCompliance = async () => {
    setComplianceLoading(true)
    setError(null)
    const content = scriptResult ? `Variant A: ${scriptResult.variant_a}\nVariant B: ${scriptResult.variant_b}\nVariant C: ${scriptResult.variant_c}` : 'Check sample affiliate content for FTC and platform compliance'
    const result = await callAIAgent(
      `Review this affiliate content for compliance issues: ${content}`,
      '69a2f935906a4d3bc28cc469'
    )
    setComplianceLoading(false)
    if (result.success) {
      const d = result?.response?.result
      setComplianceResult({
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

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl tracking-[-0.02em] text-[hsl(0,0%,92%)]">Asset Manager</h2>
          <p className="text-sm text-[hsl(0,0%,55%)] mt-1">Manage scripts, videos, and captions</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setViewMode('grid')} className={`p-2 ${viewMode === 'grid' ? 'text-[hsl(0,0%,92%)]' : 'text-[hsl(0,0%,40%)]'}`}><FiGrid size={16} /></button>
          <button onClick={() => setViewMode('list')} className={`p-2 ${viewMode === 'list' ? 'text-[hsl(0,0%,92%)]' : 'text-[hsl(0,0%,40%)]'}`}><FiList size={16} /></button>
        </div>
      </div>

      {error && <p className="text-sm text-[hsl(0,70%,55%)]">{error}</p>}

      <Tabs defaultValue="scripts">
        <TabsList className="rounded-none bg-[hsl(0,0%,10%)] border border-[hsl(0,0%,18%)]">
          <TabsTrigger value="scripts" className="rounded-none data-[state=active]:bg-[hsl(0,0%,15%)]"><FiFileText className="mr-1.5" size={13} /> Scripts</TabsTrigger>
          <TabsTrigger value="videos" className="rounded-none data-[state=active]:bg-[hsl(0,0%,15%)]"><FiFilm className="mr-1.5" size={13} /> Videos</TabsTrigger>
          <TabsTrigger value="captions" className="rounded-none data-[state=active]:bg-[hsl(0,0%,15%)]"><FiType className="mr-1.5" size={13} /> Captions</TabsTrigger>
        </TabsList>

        <TabsContent value="scripts" className="mt-4 space-y-4">
          <div className="flex gap-2">
            <Button onClick={generateScripts} disabled={scriptLoading} className="rounded-none bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white">
              {scriptLoading ? <><FiLoader className="animate-spin mr-2" size={14} /> Generating...</> : <><FiFileText className="mr-2" size={14} /> Generate Scripts</>}
            </Button>
            <Button onClick={checkCompliance} disabled={complianceLoading} variant="outline" className="rounded-none border-[hsl(0,0%,18%)] text-[hsl(0,0%,75%)]">
              {complianceLoading ? <><FiLoader className="animate-spin mr-2" size={14} /> Checking...</> : <><FiShield className="mr-2" size={14} /> Check Compliance</>}
            </Button>
          </div>

          {/* Script results from agent */}
          {scriptResult && (
            <div className="space-y-4">
              {['variant_a', 'variant_b', 'variant_c'].map((key, idx) => {
                const label = String.fromCharCode(65 + idx)
                const content = scriptResult[key] ?? ''
                return (
                  <Card key={key} className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge className="rounded-none bg-[hsl(0,70%,55%)]/10 text-[hsl(0,70%,55%)] border-[hsl(0,70%,55%)]/30">Variant {label}</Badge>
                        </div>
                        <button onClick={() => handleCopy(content, key)} className="text-[hsl(0,0%,55%)] hover:text-[hsl(0,0%,92%)]">
                          {copiedId === key ? <FiCheck size={14} /> : <FiCopy size={14} />}
                        </button>
                      </div>
                    </CardHeader>
                    <CardContent>{renderMarkdown(content || 'No content')}</CardContent>
                  </Card>
                )
              })}
              {scriptResult.hooks_summary && (
                <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
                  <CardHeader className="pb-2"><CardTitle className="text-sm text-[hsl(0,0%,92%)]">Hooks Summary</CardTitle></CardHeader>
                  <CardContent>{renderMarkdown(scriptResult.hooks_summary)}</CardContent>
                </Card>
              )}
              {scriptResult.hashtags && (
                <div><p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)] mb-1">Hashtags</p>{renderMarkdown(scriptResult.hashtags)}</div>
              )}
              {scriptResult.compliance_notes && (
                <div><p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)] mb-1">Compliance Notes</p>{renderMarkdown(scriptResult.compliance_notes)}</div>
              )}
            </div>
          )}

          {/* Sample scripts */}
          {!scriptResult && showSample && (
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-3 gap-4' : 'space-y-3'}>
              {SAMPLE_SCRIPTS.map((s) => (
                <Card key={s.id} className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Badge className="rounded-none bg-[hsl(0,70%,55%)]/10 text-[hsl(0,70%,55%)] border-[hsl(0,70%,55%)]/30">Variant {s.variant}</Badge>
                      <Badge className={`rounded-none text-[10px] ${s.compliance === 'pass' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                        <FiShield size={10} className="mr-1" />{s.compliance === 'pass' ? 'Compliant' : 'Review'}
                      </Badge>
                    </div>
                    <p className="text-sm text-[hsl(0,0%,92%)] mb-2 font-medium">{s.hook}</p>
                    <div className="flex items-center justify-between text-[11px] text-[hsl(0,0%,55%)]">
                      <span>{s.words} words</span>
                      <button className="text-[hsl(0,0%,55%)] hover:text-[hsl(0,0%,92%)]"><FiEdit size={12} /></button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!scriptResult && !showSample && (
            <div className="py-12 text-center border border-dashed border-[hsl(0,0%,18%)]">
              <FiFileText size={32} className="mx-auto text-[hsl(0,0%,25%)] mb-3" />
              <p className="text-sm text-[hsl(0,0%,55%)]">No scripts yet. Click Generate Scripts to create content.</p>
            </div>
          )}

          {/* Compliance results */}
          {complianceResult && (
            <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-[hsl(0,0%,92%)]">Compliance Report</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(complianceResult).map(([key, val]) => (
                  <div key={key}>
                    <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)] mb-1">{key.replace(/_/g, ' ')}</p>
                    {renderMarkdown(val || 'No data')}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="videos" className="mt-4">
          {showSample ? (
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-3 gap-4' : 'space-y-3'}>
              {SAMPLE_VIDEOS.map((v) => (
                <Card key={v.id} className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
                  <CardContent className="p-4">
                    <div className="h-28 bg-[hsl(0,0%,12%)] mb-3 flex items-center justify-center"><FiFilm size={20} className="text-[hsl(0,0%,30%)]" /></div>
                    <p className="text-sm text-[hsl(0,0%,92%)] mb-1">{v.title}</p>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[hsl(0,0%,55%)]">{v.duration}</span>
                      <Badge className={`rounded-none text-[10px] ${v.status === 'rendered' ? 'bg-green-500/10 text-green-400' : v.status === 'rendering' ? 'bg-blue-500/10 text-blue-400' : 'bg-[hsl(0,0%,15%)] text-[hsl(0,0%,55%)]'}`}>{v.status}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center border border-dashed border-[hsl(0,0%,18%)]">
              <FiFilm size={32} className="mx-auto text-[hsl(0,0%,25%)] mb-3" />
              <p className="text-sm text-[hsl(0,0%,55%)]">No videos yet. Generate scripts first, then produce videos.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="captions" className="mt-4">
          <div className="py-12 text-center border border-dashed border-[hsl(0,0%,18%)]">
            <FiType size={32} className="mx-auto text-[hsl(0,0%,25%)] mb-3" />
            <p className="text-sm text-[hsl(0,0%,55%)]">{showSample ? 'Caption files generated with videos.' : 'No captions yet.'}</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
