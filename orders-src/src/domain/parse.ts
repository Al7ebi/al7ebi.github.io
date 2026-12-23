import type { Pri, Unit } from './types'
import { norm, startsKnown } from './aisles'

export interface Parsed { name: string; qty?: number; unit?: Unit; price?: number; pri?: Pri; note?: string }

const UNIT: Record<string, [Unit, number]> = {}
const u = (unit: Unit, one: string, two: string) => { for (const x of one.split(' ')) UNIT[x] = [unit, 1]; for (const x of two.split(' ')) UNIT[x] = [unit, 2] }
u('حبة', 'حبه حبات حبوب قطعه قطع', 'حبتين قطعتين')
u('كيلو', 'كيلو كيلوات ك كجم كغ', 'كيلوين')
u('كرتون', 'كرتون كراتين كرتونه', 'كرتونين')
u('ربطة', 'ربطه ربطات حزمه', 'ربطتين حزمتين')
u('لتر', 'لتر لترات', 'لترين')
u('علبة', 'علبه علب', 'علبتين')
u('كيس', 'كيس اكياس', 'كيسين')
const NUM: Record<string, number> = { نص: .5, نصف: .5, ربع: .25, واحد: 1, وحده: 1, اثنين: 2, ثنتين: 2, ثلاث: 3, ثلاثه: 3, اربع: 4, اربعه: 4, خمس: 5, خمسه: 5, ست: 6, سته: 6, سبع: 7, سبعه: 7, ثمان: 8, ثمانيه: 8, تسع: 9, تسعه: 9, عشر: 10, عشره: 10, درزن: 12 }

const latin = (s: string) => s.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/٫/g, '.')

/** يزيل «[التاريخ، الوقت] المرسل:» و«التاريخ، الوقت - المرسل:» من رسائل واتساب المصدّرة. */
const unchat = (l: string) => l.replace(/[\u200e\u200f\u202a-\u202e]/g, '')
  .replace(/^\s*\[[^\]]*\d[^\]]*\]\s*[^:]{1,40}:\s*/, '')
  .replace(/^\s*[\d٠-٩]{1,4}[/-][\d٠-٩]{1,2}[/-][\d٠-٩]{2,4}[,،]?\s.{0,14}?[\d٠-٩]:[\d٠-٩]{2}[^-:]*-\s*[^:]{1,40}:\s*/, '')

export function parseItem(raw: string): Parsed | null {
  let s = latin(raw)
    .replace(/^[\s\-–—•*▪▫◦✓✔☐☑✅️·.]+/u, '').replace(/^\d+\s*[-.)]\s+/, '')
  const out: Parsed = { name: '' }
  s = s.replace(/[(（]([^)）]+)[)）]/g, (_, n) => { out.note = n.trim(); return ' ' })
  s = s.replace(/(?:^|\s)(?:ب|بـ|بسعر|سعر)?\s*(\d+(?:\.\d+)?)\s*(?:ريال|ر\.?\s?س\.?)(?=\s|$)/, (_, p) => { out.price = +p; return ' ' })
  s = s.replace(/(?:^|\s)(ضروري|عاجل|مستعجل)(?=\s|$|!)/, () => { out.pri = 'urgent'; return ' ' })
  s = s.replace(/(?:^|\s)(?:إن|ان|إذا|اذا|لو)\s(?:توفر|فيه|وجد|حصلت)(?=\s|$)/, () => { out.pri = 'maybe'; return ' ' })
  s = s.replace(/(\d)\s*[x×*]\s*/gi, '$1 ').replace(/[x×*]\s*(\d)/gi, ' $1').replace(/(\d)([\u0621-\u064A])/g, '$1 $2')
  const words = s.split(/\s+/).filter(Boolean), rest: string[] = []
  for (let i = 0; i < words.length; i++) {
    const w = norm(words[i]), next = words[i + 1] ? norm(words[i + 1]) : ''
    if (/^\d+(\.\d+)?$/.test(words[i]) && out.qty === undefined) { out.qty = +words[i]; continue }
    // الأعداد المكتوبة تُحسب كمية إن سبقت وحدة أو كانت أول الجملة
    if (w in NUM && out.qty === undefined && (UNIT[next] || i === 0 || i === words.length - 1) && words.length > 1) { out.qty = NUM[w]; continue }
    const un = UNIT[w]
    // «أكياس نفايات» اسم صنف، و«3 أكياس نفايات» كذلك؛ نتركها إن كانت العبارة صنفاً معروفاً
    if (un && !out.unit && words.length > 1 && !startsKnown([w, next]) && !(w === 'اكياس')) {
      out.unit = un[0]
      if (un[1] === 2) out.qty = 2
      continue
    }
    rest.push(words[i])
  }
  out.name = rest.join(' ').replace(/^[:،,\-–]+|[:،,\-–.!؟]+$/g, '').trim()
  return out.name.length > 1 && /[\u0621-\u064Aa-z]/i.test(out.name) ? out : null
}

/** يفصل «حليب وخبز وبيض» عند الواو فقط إن بدأ ما بعدها بصنف معروف أو كمية. */
function splitWaw(line: string): string[] {
  const words = line.split(/\s+/).filter(Boolean), parts: string[][] = [[]]
  for (let i = 0; i < words.length; i++) {
    let w = words[i]
    if (w === 'و' && parts.at(-1)!.length) { parts.push([]); continue }
    if (w[0] === 'و' && w.length > 2 && parts.at(-1)!.length) {
      const tail = [w.slice(1), ...words.slice(i + 1, i + 3)], t0 = norm(tail[0])
      if (startsKnown(tail) || UNIT[t0] || t0 in NUM || /^[\d٠-٩]/.test(t0)) { parts.push([]); w = w.slice(1) }
    }
    parts.at(-1)!.push(w)
  }
  return parts.filter(p => p.length).map(p => p.join(' '))
}

export function parseMany(text: string): Parsed[] {
  const skip = /^(السلام عليكم|هلا|مرحبا|المقاضي|مقاضي|القائمة|القائمه|قائمة|شكرا|لا تنس|جيب معك)/
  return text.replace(/([\d٠-٩])[,٫]([\d٠-٩])/g, '$1.$2').split(/\n/).map(unchat)
    .filter(l => !skip.test(l.trim().replace(/^[*\s]+/, '')) && !/^\s*\*[^*]+\*\s*$/.test(l))
    .flatMap(l => l.split(/[،,;؛+]/)).flatMap(splitWaw).map(parseItem).filter((x): x is Parsed => !!x)
}
