'use client'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Download, Image as ImageIcon, Loader2, RefreshCw, Trash2, Clipboard, ClipboardCheck, Sparkles } from 'lucide-react'

export default function Page() { return <PromptBuilder /> }

function PromptBuilder() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [imageName, setImageName] = useState<string>('')
  const [palette, setPalette] = useState<string[]>([])
  const [detectPalette, setDetectPalette] = useState(true)
  const [prompt, setPrompt] = useState('')
  const [copied, setCopied] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  const [styleTags, setStyleTags] = useState<string[]>(['editorial', 'studio', 'high-end', 'timeless'])
  const [customTag, setCustomTag] = useState('')
  const [aspect, setAspect] = useState('4:5')
  const [resolution, setResolution] = useState('4096x5120')
  const [granularity, setGranularity] = useState(6)

  const [selectedPreset, setSelectedPreset] = useState<string>('Editorial')
  const PRESETS: Record<string, any> = {
    'Editorial': { styleTags:['editorial','studio','high-end','timeless'], cdTone:'elevated, editorial, understated luxury', lightNatural:false, lightType:'soft key at 45°, large octabox', lightFill:'negative fill camera left, subtle bounce', lightRim:'optional hair light with grid', setEnv:'neutral studio, soft backdrop gradient', locationType:'in-studio', locationDetails:'seamless paper, 9ft, warm gray' },
    'Beauty': { styleTags:['beauty','close-up','skin detail'], cdTone:'clean, luminous, premium', modelPose:'head-and-shoulders, chin slightly down, eyes to camera', lightNatural:false, lightType:'large beauty dish with sock, centered', lightFill:'subtle reflector under chin', lightRim:'soft hair light', lens:'100mm', aperture:'f/8', setEnv:'seamless pastel backdrop', locationType:'in-studio', locationDetails:'seamless paper, pastel' },
    'Street': { styleTags:['street','candid','ambient'], cdTone:'gritty, cinematic, naturalistic', modelPose:'walking, mid-stride, look off camera', lightNatural:true, timeOfDay:'late afternoon', locationType:'exterior', locationDetails:'urban sidewalk, textured walls', lens:'50mm', aperture:'f/2.8' },
    'Documentary-Style': { styleTags:['documentary-style','observational','natural light'], cdConcept:'real life moment', cdTone:'unvarnished, authentic, quiet', cdFraming:'fill-the-frame, minimal direction, handheld feel', modelMood:'unaware, relaxed', directionNotes:'no posing; capture natural gestures and micro-actions', lightNatural:true, timeOfDay:'available light', locationType:'on-location', locationDetails:'real environment matching reference', setEnv:'practical set, no over-styling', setProps:'found objects only', imageTrait:'soft grain, soft lighting for a professional and balanced look' },
  }

  const [modelDesc, setModelDesc] = useState('')
  const [modelMood, setModelMood] = useState('calm, confident')
  const [modelExpression, setModelExpression] = useState('soft gaze, subtle smile')
  const [modelAge, setModelAge] = useState('mid-20s to early-30s')
  const [modelSkin, setModelSkin] = useState('medium warm undertone')
  const [modelPose, setModelPose] = useState('three-quarter stance, relaxed shoulders, hands loose')

  const [stylistLook, setStylistLook] = useState('minimal, tailored, modern classics')
  const [stylistWardrobe, setStylistWardrobe] = useState('off-white oxford, navy trouser, clean sneakers, fine silver jewelry')
  const [stylistTexture, setStylistTexture] = useState('cotton poplin, wool twill, subtle sheen')
  const [stylistNotes, setStylistNotes] = useState('avoid large logos, keep palette cohesive')

  const [cdConcept, setCdConcept] = useState('quiet confidence')
  const [cdTone, setCdTone] = useState('elevated, editorial, understated luxury')
  const [cdFraming, setCdFraming] = useState('fill-the-frame, rule of thirds, negative space controlled')
  const [cdReferences, setCdReferences] = useState('WSJ Magazine, Kinfolk, Acne Paper')

  const [setEnv, setSetEnv] = useState('neutral studio, soft backdrop gradient')
  const [setProps, setSetProps] = useState('low plinth, chrome stool, subtle fabric drape')
  const [setTexture, setSetTexture] = useState('matte walls, polished floor, gentle falloff')

  const [lightType, setLightType] = useState('soft key at 45°, large octabox')
  const [lightFill, setLightFill] = useState('negative fill camera left, subtle bounce')
  const [lightRim, setLightRim] = useState('optional hair light with grid')
  const [lightNatural, setLightNatural] = useState(false)
  const [timeOfDay, setTimeOfDay] = useState('golden hour')

  const [locationType, setLocationType] = useState('in-studio')
  const [locationDetails, setLocationDetails] = useState('seamless paper, 9ft, warm gray')

  const [equipment, setEquipment] = useState('Hasselblad 907x + CFV 100c')
  const [imageTrait, setImageTrait] = useState('soft grain, soft lighting for a professional and balanced look')
  const [lens, setLens] = useState('80mm')
  const [aperture, setAperture] = useState('f/4')
  const [shutter, setShutter] = useState('1/200s')
  const [iso, setIso] = useState('ISO 200')

  const [angle, setAngle] = useState('eye-level to slight high angle')
  const [directionNotes, setDirectionNotes] = useState('small adjustments, micro-expressions, breathe, relax shoulders')

  const targetModel = 'Google Imagen 4 Ultra'
  const imageRef = useRef<HTMLImageElement | null>(null)

  const addTag = () => { if (!customTag.trim()) return; setStyleTags(prev => Array.from(new Set([...prev, customTag.trim()]))); setCustomTag('') }
  const removeTag = (tag: string) => setStyleTags(prev => prev.filter(t => t !== tag))

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = ev => { setUploadedImage(ev.target?.result as string); setImageName(file.name) }
    reader.readAsDataURL(file)
  }

  useEffect(() => {
    if (!uploadedImage || !detectPalette) { setPalette([]); return }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D | null
      if (!ctx) return
      const targetW = 120, ratio = img.width / img.height
      canvas.width = targetW; canvas.height = Math.max(1, Math.round(targetW / ratio))
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const counts = new Map<string, number>()
      const step = Math.max(1, 12 - granularity)
      for (let i = 0; i < data.length; i += 4 * step) {
        const r = data[i], g = data[i + 1], b = data[i + 2]
        const rq = (r >> 4) << 4, gq = (g >> 4) << 4, bq = (b >> 4) << 4
        const key = `rgb(${rq},${gq},${bq})`
        counts.set(key, (counts.get(key) || 0) + 1)
      }
      const sorted = Array.from(counts.entries()).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0])
      setPalette(sorted)
    }
    img.src = uploadedImage
  }, [uploadedImage, detectPalette, granularity])

  const paletteString = useMemo(() => (palette.length ? `Dominant palette: ${palette.join(', ')}.` : ''), [palette])

  const buildPrompt = () => {
    setIsGenerating(true)
    const lines: string[] = []
    lines.push(`[Target Model] ${targetModel}`)
    if (imageName) lines.push(`[Reference] Based on uploaded image: ${imageName}`)
    if (styleTags.length) lines.push(`[Style] ${styleTags.join(', ')}`)
    lines.push(`[Aspect Ratio] ${aspect} | [Resolution] ${resolution}`)
    if (paletteString) lines.push(`[Color] ${paletteString}`)
    lines.push('')

    lines.push('[1) Model(s)]')
    lines.push(`Description: ${modelDesc || 'tbd'}.`)
    lines.push(`Mood: ${modelMood}. Expression: ${modelExpression}. Age: ${modelAge}. Skin: ${modelSkin}. Pose: ${modelPose}.`)
    lines.push('')

    lines.push('[2) Fashion Editor / Stylist]')
    lines.push(`Styling direction: ${stylistLook}. Wardrobe: ${stylistWardrobe}. Textures: ${stylistTexture}. Notes: ${stylistNotes}.`)
    lines.push('')

    lines.push('[3) Creative Director]')
    lines.push(`Concept: ${cdConcept}. Visual tone: ${cdTone}. Framing/composition: ${cdFraming}. References: ${cdReferences}.`)
    lines.push('')

    lines.push('[4) Set Designer]')
    lines.push(`Environment: ${setEnv}. Props: ${setProps}. Surface/texture: ${setTexture}.`)
    lines.push('')

    lines.push('[5) Lighting Engineer / Gaffer]')
    if (lightNatural) { lines.push(`Natural light selected. Time of day: ${timeOfDay}. Reflectors/flags: ${lightFill}.`) }
    else { lines.push(`Studio lighting. Key: ${lightType}. Fill/negative: ${lightFill}. Rim: ${lightRim}.`) }
    lines.push('')

    lines.push('[6) Location Scout]')
    lines.push(`Location: ${locationType}. Details: ${locationDetails}.`)
    lines.push('')

    lines.push('[7) Assistant Photographer / First Assistant]')
    lines.push(`Camera: ${equipment}. Lens: ${lens}. Exposure: ${aperture}, ${shutter}, ${iso}. Image traits: ${imageTrait}.`)
    lines.push('')

    lines.push('[8) Photographer]')
    lines.push(`Angles & direction: ${angle}. Direction notes: ${directionNotes}.`)

    const final = lines.join('\n')
    setPrompt(final)
    setIsGenerating(false)
  }

  const handleCopy = async () => { if (!prompt) return; await navigator.clipboard.writeText(prompt); setCopied(true); setTimeout(()=>setCopied(false),1500) }
  const handleDownload = () => {
    if (!prompt) return
    const blob = new Blob([prompt], { type:'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url
    const base = imageName ? imageName.replace(/\.[^.]+$/, '') : 'prompt'
    a.download = `${base}-imagen4-prompt.txt`; a.click()
    setTimeout(()=>URL.revokeObjectURL(url), 1000)
  }

  const resetAll = () => {
    setUploadedImage(null); setImageName(''); setPalette([]); setPrompt('')
    setStyleTags(['editorial','studio','high-end','timeless']); setAspect('4:5'); setResolution('4096x5120'); setGranularity(6)
    setModelDesc(''); setModelMood('calm, confident'); setModelExpression('soft gaze, subtle smile'); setModelAge('mid-20s to early-30s'); setModelSkin('medium warm undertone'); setModelPose('three-quarter stance, relaxed shoulders, hands loose')
    setStylistLook('minimal, tailored, modern classics'); setStylistWardrobe('off-white oxford, navy trouser, clean sneakers, fine silver jewelry'); setStylistTexture('cotton poplin, wool twill, subtle sheen'); setStylistNotes('avoid large logos, keep palette cohesive')
    setCdConcept('quiet confidence'); setCdTone('elevated, editorial, understated luxury'); setCdFraming('fill-the-frame, rule of thirds, negative space controlled'); setCdReferences('WSJ Magazine, Kinfolk, Acne Paper')
    setSetEnv('neutral studio, soft backdrop gradient'); setSetProps('low plinth, chrome stool, subtle fabric drape'); setSetTexture('matte walls, polished floor, gentle falloff')
    setLightType('soft key at 45°, large octabox'); setLightFill('negative fill camera left, subtle bounce'); setLightRim('optional hair light with grid'); setLightNatural(false); setTimeOfDay('golden hour')
    setLocationType('in-studio'); setLocationDetails('seamless paper, 9ft, warm gray')
    setEquipment('Hasselblad 907x + CFV 100c'); setImageTrait('soft grain, soft lighting for a professional and balanced look'); setLens('80mm'); setAperture('f/4'); setShutter('1/200s'); setIso('ISO 200')
    setAngle('eye-level to slight high angle'); setDirectionNotes('small adjustments, micro-expressions, breathe, relax shoulders')
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-neutral-50/70 border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-black text-white grid place-content-center font-semibold">P</div>
            <div className="font-semibold tracking-tight">Photographer Prompt Builder</div>
            <div className="text-xs text-neutral-500 ml-2">for {targetModel}</div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={resetAll} className="gap-2"><RefreshCw className="h-4 w-4"/>Reset</Button>
            <Button variant="secondary" onClick={handleCopy} className="gap-2">{copied ? (<><ClipboardCheck className="h-4 w-4"/>Copied</>) : (<><Clipboard className="h-4 w-4"/>Copy</>)}</Button>
            <Button onClick={buildPrompt} className="gap-2"><Sparkles className="h-4 w-4"/>Generate Prompt</Button>
            <Button onClick={handleDownload} className="gap-2"><Download className="h-4 w-4"/>Download</Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 grid md:grid-cols-12 gap-6">
        <section className="md:col-span-4 space-y-6">
          <Card className="shadow-sm">
            <CardHeader><CardTitle className="text-base">Reference Image</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Label htmlFor="upload" className="text-sm">Upload photo example (JPG/PNG)</Label>
              <div className="flex items-center gap-2"><Input id="upload" type="file" accept="image/*" onChange={handleImageUpload} /></div>
              {uploadedImage ? (
                <div className="space-y-3">
                  <div className="relative rounded-xl overflow-hidden bg-white border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={uploadedImage} alt="reference" className="w-full h-auto" ref={imageRef} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-neutral-500 truncate">{imageName}</div>
                    <Button variant="ghost" size="icon" onClick={() => { setUploadedImage(null); setImageName(''); }}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              ) : (<div className="text-sm text-neutral-500 flex items-center gap-2"><ImageIcon className="h-4 w-4"/>No image uploaded yet</div>)}

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <Switch checked={detectPalette} onCheckedChange={setDetectPalette} id="palette" />
                  <Label htmlFor="palette" className="text-sm">Detect color palette</Label>
                </div>
                <div className="w-36 flex items-center gap-2">
                  <Label className="text-xs whitespace-nowrap">Detail</Label>
                  <Slider value={[granularity]} min={2} max={10} step={1} onValueChange={(v)=>setGranularity(v[0])} />
                </div>
              </div>
              {palette.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {palette.map((c, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="h-5 w-5 rounded" style={{ backgroundColor: c }} />
                      <div className="text-xs text-neutral-700">{c}</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader><CardTitle className="text-base">Global Settings</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <Label className="text-sm">Preset</Label>
                  <div className="flex gap-2">
                    <select className="w-full border rounded-md px-3 py-2 text-sm bg-white" value={selectedPreset} onChange={(e)=>setSelectedPreset(e.target.value)}>
                      {Object.keys(PRESETS).map(key => (<option key={key} value={key}>{key}</option>))}
                    </select>
                    <Button variant="secondary" onClick={()=>applyPreset(selectedPreset)}>Apply</Button>
                  </div>
                </div>
                <div>
                  <Label className="text-sm">Aspect Ratio</Label>
                  <Input value={aspect} onChange={(e)=>setAspect(e.target.value)} placeholder="e.g., 4:5" />
                </div>
                <div>
                  <Label className="text-sm">Resolution</Label>
                  <Input value={resolution} onChange={(e)=>setResolution(e.target.value)} placeholder="e.g., 4096x5120" />
                </div>
              </div>
              <div>
                <Label className="text-sm">Style Tags</Label>
                <div className="flex flex-wrap gap-2 py-1">
                  {styleTags.map(t => (<Badge key={t} variant="secondary" className="cursor-pointer" onClick={()=>removeTag(t)}>{t} ✕</Badge>))}
                </div>
                <div className="flex gap-2">
                  <Input value={customTag} onChange={(e)=>setCustomTag(e.target.value)} placeholder="Add tag" onKeyDown={(e)=>{ if(e.key==='Enter'){ e.preventDefault(); if(customTag.trim()){ setStyleTags(prev=>Array.from(new Set([...prev, customTag.trim()]))); setCustomTag('') } }}} />
                  <Button type="button" variant="secondary" onClick={()=>{ if(customTag.trim()){ setStyleTags(prev=>Array.from(new Set([...prev, customTag.trim()]))); setCustomTag('') }}}>Add</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="md:col-span-8 space-y-6">
          <Tabs defaultValue="model">
            <TabsList className="flex flex-wrap">
              <TabsTrigger value="model">Model(s)</TabsTrigger>
              <TabsTrigger value="stylist">Stylist</TabsTrigger>
              <TabsTrigger value="cd">Creative Director</TabsTrigger>
              <TabsTrigger value="set">Set Designer</TabsTrigger>
              <TabsTrigger value="light">Lighting</TabsTrigger>
              <TabsTrigger value="location">Location Scout</TabsTrigger>
              <TabsTrigger value="assistant">Assistant</TabsTrigger>
              <TabsTrigger value="photographer">Photographer</TabsTrigger>
              <TabsTrigger value="output">Output</TabsTrigger>
            </TabsList>

            <TabsContent value="model">
              <PersonaCard title="Model(s)">
                <Field label="Full description" value={modelDesc} onChange={setModelDesc} placeholder="height, build, ethnicity, features, hair, eyes..." textarea />
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Mood" value={modelMood} onChange={setModelMood} />
                  <Field label="Expression" value={modelExpression} onChange={setModelExpression} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Age" value={modelAge} onChange={setModelAge} />
                  <Field label="Skin color / undertone" value={modelSkin} onChange={setModelSkin} />
                </div>
                <Field label="Pose" value={modelPose} onChange={setModelPose} />
              </PersonaCard>
            </TabsContent>

            <TabsContent value="stylist">
              <PersonaCard title="Fashion Editor / Stylist">
                <Field label="Styling direction" value={stylistLook} onChange={setStylistLook} />
                <Field label="Wardrobe" value={stylistWardrobe} onChange={setStylistWardrobe} textarea />
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Textures / materials" value={stylistTexture} onChange={setStylistTexture} />
                  <Field label="Notes" value={stylistNotes} onChange={setStylistNotes} />
                </div>
              </PersonaCard>
            </TabsContent>

            <TabsContent value="cd">
              <PersonaCard title="Creative Director">
                <Field label="Concept" value={cdConcept} onChange={setCdConcept} />
                <Field label="Visual tone" value={cdTone} onChange={setCdTone} />
                <Field label="Framing / composition" value={cdFraming} onChange={setCdFraming} />
                <Field label="References" value={cdReferences} onChange={setCdReferences} placeholder="magazines, photographers, campaigns" />
              </PersonaCard>
            </TabsContent>

            <TabsContent value="set">
              <PersonaCard title="Set Designer">
                <Field label="Environment" value={setEnv} onChange={setSetEnv} />
                <Field label="Props" value={setProps} onChange={setSetProps} />
                <Field label="Surface / texture" value={setTexture} onChange={setSetTexture} />
              </PersonaCard>
            </TabsContent>

            <TabsContent value="light">
              <PersonaCard title="Lighting Engineer / Gaffer">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch checked={lightNatural} onCheckedChange={setLightNatural} id="nat" />
                    <Label htmlFor="nat" className="text-sm">Use natural light</Label>
                  </div>
                  {lightNatural && (<div className="w-48"><Field label="Time of day" value={timeOfDay} onChange={setTimeOfDay} /></div>)}
                </div>
                {!lightNatural && (<><Field label="Key light" value={lightType} onChange={setLightType} /><Field label="Fill / negative" value={lightFill} onChange={setLightFill} /><Field label="Rim / hair" value={lightRim} onChange={setLightRim} /></>)}
              </PersonaCard>
            </TabsContent>

            <TabsContent value="location">
              <PersonaCard title="Location Scout">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Location type" value={locationType} onChange={setLocationType} placeholder="in-studio, interior, exterior..." />
                  <Field label="Details" value={locationDetails} onChange={setLocationDetails} />
                </div>
              </PersonaCard>
            </TabsContent>

            <TabsContent value="assistant">
              <PersonaCard title="Assistant Photographer / First Assistant">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Camera (fixed)" value={equipment} onChange={setEquipment} readOnly />
                  <Field label="Lens" value={lens} onChange={setLens} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Field label="Aperture" value={aperture} onChange={setAperture} />
                  <Field label="Shutter" value={shutter} onChange={setShutter} />
                  <Field label="ISO" value={iso} onChange={setIso} />
                </div>
                <Field label="Image traits" value={imageTrait} onChange={setImageTrait} />
              </PersonaCard>
            </TabsContent>

            <TabsContent value="photographer">
              <PersonaCard title="Photographer">
                <Field label="Angles" value={angle} onChange={setAngle} />
                <Field label="Direction notes" value={directionNotes} onChange={setDirectionNotes} textarea />
              </PersonaCard>
            </TabsContent>

            <TabsContent value="output">
              <Card className="shadow-sm">
                <CardHeader><CardTitle className="text-base">Prompt Output</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-xs text-neutral-500">This prompt is structured for {targetModel}. Edit any fields above, then click Generate.</div>
                  <Textarea value={prompt} onChange={(e)=>setPrompt(e.target.value)} className="h-72" placeholder="Click Generate Prompt to build formatted text..." />
                  <div className="flex gap-2">
                    <Button onClick={buildPrompt} className="gap-2"><Sparkles className="h-4 w-4"/>Generate</Button>
                    <Button variant="secondary" onClick={handleCopy} className="gap-2">{copied ? (<><ClipboardCheck className="h-4 w-4"/>Copied</>) : (<><Clipboard className="h-4 w-4"/>Copy</>)}</Button>
                    <Button variant="ghost" onClick={handleDownload} className="gap-2"><Download className="h-4 w-4"/>Download .txt</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>
      </main>

      <footer className="max-w-6xl mx-auto px-4 pb-10 pt-2 text-xs text-neutral-500">
        Built for fashion/editorial photographers. Prompts include a fixed equipment line: "Hasselblad 907x + CFV 100c" and image trait: "soft grain, soft lighting for a professional and balanced look".
      </footer>
    </div>
  )
}

function PersonaCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (<Card className="shadow-sm"><CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader><CardContent className="space-y-3">{children}</CardContent></Card>)
}
function Field({ label, value, onChange, placeholder, textarea = false, readOnly = false }:{
  label: string; value: string; onChange: (v: string)=>void; placeholder?: string; textarea?: boolean; readOnly?: boolean;
}){
  return (
    <div className="space-y-1">
      <Label className="text-sm">{label}</Label>
      {textarea ? (<Textarea value={value} onChange={(e)=>onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly} />) : (<Input value={value} onChange={(e)=>onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly} />)}
    </div>
  )
}
