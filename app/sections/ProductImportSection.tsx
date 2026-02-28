'use client'

import { useState } from 'react'
import { FiArrowRight, FiArrowLeft, FiCheck, FiLoader, FiGlobe, FiPackage } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { callAIAgent } from '@/lib/aiAgent'

interface ProductImportProps {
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

export default function ProductImportSection({ showSample }: ProductImportProps) {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({
    url: showSample ? 'https://example.com/supplement-pro' : '',
    name: showSample ? 'SupplementPro Max' : '',
    benefits: showSample ? 'Increased energy, better focus, improved recovery, natural ingredients' : '',
    usps: showSample ? 'Clinically tested, 30-day money back guarantee, organic formula' : '',
    price: showSample ? '49.99' : '',
    commission: showSample ? '35%' : '',
    target: showSample ? 'Health-conscious adults 25-45, fitness enthusiasts, busy professionals' : '',
    landingPage: showSample ? 'https://example.com/supplement-pro?ref=affiliate' : '',
  })
  const [contentSettings, setContentSettings] = useState({
    style: 'faceless-stock',
    frequency: 2,
    region: 'DACH',
  })
  const [productData, setProductData] = useState<Record<string, string> | null>(null)

  const handleExtract = async () => {
    setLoading(true)
    setError(null)
    const msg = `Analyze this product: ${form.url || 'N/A'}. Product details: Name: ${form.name || 'N/A'}, Landing Page: ${form.landingPage || 'N/A'}, Benefits: ${form.benefits || 'N/A'}, USPs: ${form.usps || 'N/A'}, Price: ${form.price || 'N/A'}, Commission: ${form.commission || 'N/A'}, Target: ${form.target || 'N/A'}`
    const result = await callAIAgent(msg, '69a2f8e5944ebcd883b3b36f')
    setLoading(false)
    if (result.success) {
      const d = result?.response?.result
      setProductData({
        product_name: d?.product_name ?? form.name ?? '',
        target_persona: d?.target_persona ?? '',
        pain_points: d?.pain_points ?? '',
        usps: d?.usps ?? '',
        key_benefits: d?.key_benefits ?? '',
        objections: d?.objections ?? '',
        offer_summary: d?.offer_summary ?? '',
        messaging_framework: d?.messaging_framework ?? '',
        recommended_angles: d?.recommended_angles ?? '',
      })
      setStep(2)
    } else {
      setError(result?.error ?? 'Extraction failed')
    }
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="font-serif text-2xl tracking-[-0.02em] text-[hsl(0,0%,92%)]">Product Import</h2>
        <p className="text-sm text-[hsl(0,0%,55%)] mt-1">Set up your affiliate product for content generation</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {['Product Import', 'Content Settings', 'Review & Confirm'].map((s, idx) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-7 h-7 flex items-center justify-center text-xs border ${step > idx + 1 ? 'bg-green-500/20 border-green-500 text-green-400' : step === idx + 1 ? 'bg-[hsl(0,70%,55%)]/20 border-[hsl(0,70%,55%)] text-[hsl(0,70%,55%)]' : 'border-[hsl(0,0%,25%)] text-[hsl(0,0%,40%)]'}`}>
              {step > idx + 1 ? <FiCheck size={12} /> : idx + 1}
            </div>
            <span className={`text-xs ${step === idx + 1 ? 'text-[hsl(0,0%,92%)]' : 'text-[hsl(0,0%,40%)]'}`}>{s}</span>
            {idx < 2 && <div className="w-8 h-[1px] bg-[hsl(0,0%,18%)]" />}
          </div>
        ))}
      </div>

      {/* Step 1: Product Import */}
      {step === 1 && (
        <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
          <CardHeader><CardTitle className="font-serif text-lg text-[hsl(0,0%,92%)]">Product Details</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div className="flex gap-3">
              <div className="flex-1">
                <Label className="text-xs text-[hsl(0,0%,55%)]">Product URL</Label>
                <Input placeholder="https://..." value={form.url} onChange={(e) => setForm(prev => ({ ...prev, url: e.target.value }))} className="rounded-none border-[hsl(0,0%,22%)] bg-[hsl(0,0%,10%)] text-[hsl(0,0%,92%)] mt-1" />
              </div>
              <Button onClick={handleExtract} disabled={loading} className="rounded-none bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white self-end">
                {loading ? <FiLoader className="animate-spin mr-1" size={14} /> : <FiGlobe className="mr-1" size={14} />}
                Extract
              </Button>
            </div>
            <Separator className="bg-[hsl(0,0%,15%)]" />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-[hsl(0,0%,55%)]">Product Name *</Label>
                <Input value={form.name} onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))} className="rounded-none border-[hsl(0,0%,22%)] bg-[hsl(0,0%,10%)] text-[hsl(0,0%,92%)] mt-1" />
              </div>
              <div>
                <Label className="text-xs text-[hsl(0,0%,55%)]">Landing Page URL</Label>
                <Input value={form.landingPage} onChange={(e) => setForm(prev => ({ ...prev, landingPage: e.target.value }))} className="rounded-none border-[hsl(0,0%,22%)] bg-[hsl(0,0%,10%)] text-[hsl(0,0%,92%)] mt-1" />
              </div>
              <div>
                <Label className="text-xs text-[hsl(0,0%,55%)]">Price</Label>
                <Input value={form.price} onChange={(e) => setForm(prev => ({ ...prev, price: e.target.value }))} className="rounded-none border-[hsl(0,0%,22%)] bg-[hsl(0,0%,10%)] text-[hsl(0,0%,92%)] mt-1" />
              </div>
              <div>
                <Label className="text-xs text-[hsl(0,0%,55%)]">Commission Rate</Label>
                <Input value={form.commission} onChange={(e) => setForm(prev => ({ ...prev, commission: e.target.value }))} className="rounded-none border-[hsl(0,0%,22%)] bg-[hsl(0,0%,10%)] text-[hsl(0,0%,92%)] mt-1" />
              </div>
            </div>
            <div>
              <Label className="text-xs text-[hsl(0,0%,55%)]">Key Benefits</Label>
              <Textarea value={form.benefits} onChange={(e) => setForm(prev => ({ ...prev, benefits: e.target.value }))} rows={3} className="rounded-none border-[hsl(0,0%,22%)] bg-[hsl(0,0%,10%)] text-[hsl(0,0%,92%)] mt-1" />
            </div>
            <div>
              <Label className="text-xs text-[hsl(0,0%,55%)]">Unique Selling Points</Label>
              <Textarea value={form.usps} onChange={(e) => setForm(prev => ({ ...prev, usps: e.target.value }))} rows={2} className="rounded-none border-[hsl(0,0%,22%)] bg-[hsl(0,0%,10%)] text-[hsl(0,0%,92%)] mt-1" />
            </div>
            <div>
              <Label className="text-xs text-[hsl(0,0%,55%)]">Target Audience</Label>
              <Textarea value={form.target} onChange={(e) => setForm(prev => ({ ...prev, target: e.target.value }))} rows={2} className="rounded-none border-[hsl(0,0%,22%)] bg-[hsl(0,0%,10%)] text-[hsl(0,0%,92%)] mt-1" />
            </div>
            {error && <p className="text-sm text-[hsl(0,70%,55%)]">{error}</p>}
            <div className="flex justify-end">
              <Button onClick={() => { if (!productData) handleExtract(); else setStep(2) }} disabled={loading || !form.name} className="rounded-none bg-[hsl(0,0%,92%)] text-[hsl(0,0%,6%)] hover:bg-[hsl(0,0%,82%)]">
                Next <FiArrowRight className="ml-1" size={14} />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Content Settings */}
      {step === 2 && (
        <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
          <CardHeader><CardTitle className="font-serif text-lg text-[hsl(0,0%,92%)]">Content Settings</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div>
              <Label className="text-xs text-[hsl(0,0%,55%)]">Content Style</Label>
              <div className="grid grid-cols-3 gap-3 mt-2">
                {['Faceless Stock', 'UGC Style', 'Green Screen'].map((s, i) => (
                  <button key={s} onClick={() => i === 0 && setContentSettings(prev => ({ ...prev, style: 'faceless-stock' }))} className={`p-3 border text-sm text-center ${i === 0 ? 'border-[hsl(0,70%,55%)] bg-[hsl(0,70%,55%)]/10 text-[hsl(0,70%,55%)]' : 'border-[hsl(0,0%,18%)] text-[hsl(0,0%,40%)] cursor-not-allowed'}`}>
                    {s}{i > 0 && <span className="block text-[10px] mt-1">Coming Soon</span>}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-xs text-[hsl(0,0%,55%)]">Posting Frequency: {contentSettings.frequency}/day</Label>
              <input type="range" min={1} max={3} value={contentSettings.frequency} onChange={(e) => setContentSettings(prev => ({ ...prev, frequency: Number(e.target.value) }))} className="w-full mt-2 accent-[hsl(0,70%,55%)]" />
              <div className="flex justify-between text-[10px] text-[hsl(0,0%,40%)]"><span>1/day</span><span>2/day</span><span>3/day</span></div>
            </div>
            <div>
              <Label className="text-xs text-[hsl(0,0%,55%)]">Target Region</Label>
              <div className="flex gap-2 mt-2">
                {['DACH', 'US/UK', 'Global'].map((r) => (
                  <button key={r} onClick={() => setContentSettings(prev => ({ ...prev, region: r }))} className={`px-4 py-2 border text-sm ${contentSettings.region === r ? 'border-[hsl(0,70%,55%)] bg-[hsl(0,70%,55%)]/10 text-[hsl(0,70%,55%)]' : 'border-[hsl(0,0%,18%)] text-[hsl(0,0%,55%)]'}`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)} className="rounded-none border-[hsl(0,0%,18%)] text-[hsl(0,0%,75%)]"><FiArrowLeft className="mr-1" size={14} /> Back</Button>
              <Button onClick={() => setStep(3)} className="rounded-none bg-[hsl(0,0%,92%)] text-[hsl(0,0%,6%)] hover:bg-[hsl(0,0%,82%)]">Review <FiArrowRight className="ml-1" size={14} /></Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <Card className="rounded-none border-[hsl(0,0%,18%)] bg-[hsl(0,0%,8%)]">
          <CardHeader><CardTitle className="font-serif text-lg text-[hsl(0,0%,92%)]">Product Brief Preview</CardTitle></CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              <div className="space-y-4">
                {productData ? Object.entries(productData).map(([key, val]) => (
                  <div key={key} className="border-b border-[hsl(0,0%,15%)] pb-3">
                    <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)] mb-1">{key.replace(/_/g, ' ')}</p>
                    {renderMarkdown(val || 'No data available')}
                  </div>
                )) : (
                  <div className="space-y-3">
                    <div className="border-b border-[hsl(0,0%,15%)] pb-3">
                      <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)] mb-1">Product Name</p>
                      <p className="text-sm text-[hsl(0,0%,75%)]">{form.name || 'Not set'}</p>
                    </div>
                    <div className="border-b border-[hsl(0,0%,15%)] pb-3">
                      <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)] mb-1">Benefits</p>
                      <p className="text-sm text-[hsl(0,0%,75%)]">{form.benefits || 'Not set'}</p>
                    </div>
                    <div className="border-b border-[hsl(0,0%,15%)] pb-3">
                      <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)] mb-1">Target Audience</p>
                      <p className="text-sm text-[hsl(0,0%,75%)]">{form.target || 'Not set'}</p>
                    </div>
                  </div>
                )}
                <div className="border-b border-[hsl(0,0%,15%)] pb-3">
                  <p className="text-[10px] uppercase tracking-wider text-[hsl(0,0%,55%)] mb-1">Content Settings</p>
                  <p className="text-sm text-[hsl(0,0%,75%)]">Style: Faceless Stock | Frequency: {contentSettings.frequency}/day | Region: {contentSettings.region}</p>
                </div>
              </div>
            </ScrollArea>
            <div className="flex justify-between mt-4">
              <Button variant="outline" onClick={() => setStep(2)} className="rounded-none border-[hsl(0,0%,18%)] text-[hsl(0,0%,75%)]"><FiArrowLeft className="mr-1" size={14} /> Back</Button>
              <Button className="rounded-none bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white"><FiCheck className="mr-1" size={14} /> Confirm & Save</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
