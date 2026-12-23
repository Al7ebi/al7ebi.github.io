import { useEffect, useRef, useState } from 'react'
import { toast } from './ui-state'
import { setMeta } from '../data/store'
import { subscribePush, unsubscribePush } from '../data/sync'

/** داخل صفحة معاينة مضمّنة: التنزيل والمايك والإشعارات محجوبة من المتصفح. */
export const EMBED = (() => { try { return self !== top } catch { return true } })()
export const PWA = matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true

export function useWakeLock(on: boolean) {
  const [held, setHeld] = useState(false)
  useEffect(() => {
    if (!on) return
    let lock: any, off = false
    const ask = async () => { if (document.hidden) return; try { lock = await (navigator as any).wakeLock.request('screen'); if (off) return lock.release(); setHeld(true); lock.addEventListener('release', () => setHeld(false)) } catch { setHeld(false) } }
    ask(); document.addEventListener('visibilitychange', ask)
    return () => { off = true; document.removeEventListener('visibilitychange', ask); lock?.release?.() }
  }, [on])
  return held
}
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
export async function shrink(file: File, max = 900): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const im = new Image(); im.src = url; await im.decode()
    const r = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas')
    c.width = im.width * r; c.height = im.height * r; const g = c.getContext('2d')!
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height)
    let q = .7, d = c.toDataURL('image/jpeg', q); while (d.length > 300000 && q > .3) d = c.toDataURL('image/jpeg', q -= .15)
    return d
  } finally { URL.revokeObjectURL(url) }
}
export function download(name: string, text: string, type: string) {
  if (EMBED) return toast('التنزيل متاح في النسخة المثبتة')
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000)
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
/** موعد أسبوعي في تقويم الجوال: ينبّه حتى والتطبيق مغلق. */
function nextAt(day: number, time: string) {
  const [h, m] = time.split(':').map(Number), d = new Date(); d.setDate(d.getDate() + ((day - d.getDay() + 7) % 7)); d.setHours(h, m, 0, 0)
  if (d.getTime() < Date.now()) d.setDate(d.getDate() + 7)
  const p = (n: number) => String(n).padStart(2, '0'), f = (d: Date) => `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`
  return [f(d), f(new Date(d.getTime() + 36e5))]
}
export const googleCalendar = (name: string, day: number, time: string) => { const [a, b] = nextAt(day, time); return 'https://calendar.google.com/calendar/render?action=TEMPLATE&ctz=' + encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone) + '&text=' + encodeURIComponent('تسوق ' + name) + `&dates=${a}/${b}&recur=` + encodeURIComponent('RRULE:FREQ=WEEKLY') + '&details=' + encodeURIComponent(location.origin + location.pathname) }
export function calendarFile(name: string, day: number, time: string) {
  const [at] = nextAt(day, time)
  const u = new Date().toISOString().replace(/[-:]|\.\d+/g, '')
  download('مقاضي.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//maqadi//AR', 'BEGIN:VEVENT', `UID:maqadi-${day}-${time.replace(':', '')}`, `DTSTAMP:${u}`, `DTSTART:${at}`, 'DURATION:PT1H', 'RRULE:FREQ=WEEKLY', `SUMMARY:تسوق ${name}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:تسوق ${name}`, 'TRIGGER:-PT30M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'), 'text/calendar')
}
