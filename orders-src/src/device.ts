import { useEffect, useRef, useState } from 'react'
import { toast } from './ui-state'
import { setMeta } from './data/store'
import { subscribePush, unsubscribePush } from './data/sync'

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
export async function disableNotify() { await unsubscribePush().catch(() => {}); setMeta('notify', false) }

let audio: AudioContext | undefined
/** المتصفح لا يسمح بالصوت إلا بعد أول لمسة. */
export const unlockAudio = () => addEventListener('pointerdown', () => { try { audio ??= new AudioContext(); audio.resume() } catch { } })
export function chime() {
  if (!audio || audio.state !== 'running') return
  for (const [f, at] of [[784, 0], [1175, .14]]) { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.25, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .5) }
}
/** والتطبيق أمامك: تنبيه داخلي بصوت. أما وهو مغلق فالخادم يرسل إشعار الجوال. */
export function notify(text: string) { if (!document.hidden) { toast(text); chime() } }
