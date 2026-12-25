import { useEffect, useRef, useState } from 'react'
import { toast } from './ui-state'
import { meta, setMeta } from './data/store'
import { session, subscribePush, testPush, unsubscribePush } from './data/sync'

/** داخل صفحة معاينة مضمّنة: التنزيل والمايك والإشعارات محجوبة من المتصفح. */
export const EMBED = (() => { try { return self !== top } catch { return true } })()
export const PWA = matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true

export function useVoice(onText: (t: string) => void) {
  const [live, setLive] = useState(''), [on, setOn] = useState(false), rec = useRef<any>(null)
  const start = () => {
    if (on) return rec.current?.stop()
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const no = () => toast('الإملاء غير متاح هنا، استخدم مايك لوحة المفاتيح')
    if (!SR || EMBED) return no()
    const r = rec.current = new SR(); let text = ''
    r.lang = 'ar-SA'; r.interimResults = true
    r.onresult = (e: any) => { text = [...e.results].map((x: any) => x[0].transcript).join(' '); setLive(text) }
    r.onerror = (e: any) => { if (e.error === 'not-allowed') toast('اسمح للمايك من إعدادات المتصفح'); else if (e.error !== 'no-speech' && e.error !== 'aborted') no() }
    r.onend = () => { setOn(false); setLive(''); if (text.trim()) onText(text.trim()) }
    try { r.start(); setOn(true) } catch { no() }
  }
  useEffect(() => () => rec.current?.abort?.(), [])
  return { on, live, start }
}
export async function copy(t: string, ok = 'نُسخ') { try { await navigator.clipboard.writeText(t); toast(ok) } catch { toast('تعذّر النسخ، حدد النص وانسخه') } }

export const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export async function enableNotify(member: string) {
  if (EMBED) return toast('متاحة في النسخة المثبتة')
  if (!('Notification' in window) || !('PushManager' in window)) return toast(IOS ? 'أضف التطبيق إلى الشاشة الرئيسية وافتحه من أيقونته أولاً' : 'هذا المتصفح لا يدعم الإشعارات، افتحه في كروم')
  if (await Notification.requestPermission() !== 'granted') return toast('الإشعارات محظورة، اسمح بها من إعدادات الجوال')
  try { if (await subscribePush(member)) { setMeta('notify', true); chime(); toast('الإشعارات مفعّلة على هذا الجوال') } else toast('تعذّر التفعيل، أعد فتح التطبيق وحاول') }
  catch { toast('تعذّر التفعيل، تأكد من النت وحاول مرة أخرى') }
}
/** إعادة التثبيت تلغي إذن الجوال، فلا نعرض الإشعارات مفعّلة وهي متوقفة. */
export async function refreshNotify(member: string) {
  if (!meta.notify || !session()) return
  if (!('Notification' in window) || Notification.permission !== 'granted') return setMeta('notify', false)
  await subscribePush(member).catch(() => {})
}
export async function tryNotify(member: string) {
  toast('أرسلنا إشعار تجربة، يصلك خلال ثوانٍ')
  try { if (!await testPush(member)) toast('لم يكتمل التسجيل، أطفئ الإشعارات وشغّلها من جديد') } catch { toast('تعذّر الاتصال، تأكد من النت') }
}
export async function disableNotify() { await unsubscribePush().catch(() => {}); setMeta('notify', false) }

let audio: AudioContext | undefined
/** المتصفح لا يسمح بالصوت إلا بعد أول لمسة. */
export const unlockAudio = () => addEventListener('pointerdown', () => { try { audio ??= new AudioContext(); audio.resume() } catch { } })
type Note = [freq: number, at: number, len: number]
export const TONES: Record<string, { t: string; w: OscillatorType; n: Note[] }> = {
  chime: { t: 'رنّة هادئة', w: 'sine', n: [[784, 0, .5], [1175, .14, .6]] },
  bell: { t: 'جرس', w: 'sine', n: [[1047, 0, 1.4], [2094, 0, .9], [3140, 0, .5]] },
  drop: { t: 'قطرة', w: 'sine', n: [[1400, 0, .12], [900, .09, .18]] },
  marimba: { t: 'ماريمبا', w: 'triangle', n: [[523, 0, .3], [659, .13, .3], [784, .26, .3], [1047, .39, .5]] },
  door: { t: 'جرس باب', w: 'triangle', n: [[659, 0, .8], [523, .4, 1.1]] },
  alert: { t: 'تنبيه قوي', w: 'square', n: [[880, 0, .14], [880, .2, .14], [1175, .4, .3]] },
}
/** النغمة المختارة لهذا الجوال: إحدى الجاهزة، أو file لملف من الجهاز، أو off. */
export const toneNow = () => (meta.tone as string) || 'chime'
let source: AudioBufferSourceNode | undefined
export async function chime(tone = toneNow()) {
  if (tone === 'off') return
  try { audio ??= new AudioContext(); if (audio.state !== 'running') await Promise.race([audio.resume(), new Promise(r => setTimeout(r, 400))]) } catch { return }
  if (audio.state !== 'running') return
  source?.stop(); source = undefined
  if (tone === 'file' && meta.toneFile) {
    const b = await audio.decodeAudioData((meta.toneFile.data as ArrayBuffer).slice(0)), g = audio.createGain(), t = audio.currentTime, len = Math.min(b.duration, 6)
    source = audio.createBufferSource(); source.buffer = b; g.gain.setValueAtTime(1, t + Math.max(0, len - .4)); g.gain.linearRampToValueAtTime(0, t + len)
    source.connect(g).connect(audio.destination); source.start(t); source.stop(t + len); return
  }
  const { w, n } = TONES[tone] || TONES.chime
  for (const [f, at, len] of n) { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at; o.type = w; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(w === 'square' ? .12 : .28, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len) }
}
export async function pickTone(f: File) {
  if (f.size > 8e6) return toast('الملف كبير، اختر مقطعاً أقصر')
  try { audio ??= new AudioContext(); const data = await f.arrayBuffer(); await audio.decodeAudioData(data.slice(0)); setMeta('toneFile', { name: f.name.replace(/\.[^.]+$/, ''), data }); setMeta('tone', 'file'); chime('file') }
  catch { toast('تعذّر تشغيل هذا الملف، جرّب MP3') }
}
/** والتطبيق أمامك: تنبيه داخلي بصوت. أما وهو مغلق فالخادم يرسل إشعار الجوال. */
export function notify(text: string) { if (document.hidden) return; toast(text); if (!meta.notify || meta.tone) chime() }
