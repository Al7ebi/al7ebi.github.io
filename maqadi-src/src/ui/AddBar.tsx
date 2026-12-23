import { useMemo, useState } from 'react'
import { ClipboardList, Mic, Plus, Square } from 'lucide-react'
import { useAll } from '../data/store'
import { CATALOG, keyOf } from '../domain/aisles'
import { parseItem, parseMany } from '../domain/parse'
import type { Item, Prod } from '../domain/types'
import { addMany, addText, recall } from '../app/actions'
import { setUI } from '../app/ui-state'
import { useVoice } from '../app/device'
import { sar } from './kit'

/** شريط الإضافة ثابت فوق التبويبات، في متناول الإبهام دائماً. */
export function AddBar({ list, name }: { list: string; name?: string }) {
  const [v, setV] = useState(''), [focus, setFocus] = useState(false), prods = useAll<Prod>('prod'), its = useAll<Item>('item')
  const addAll = (text: string) => { const ps = parseMany(text); if (ps.length > 1) addMany(list, ps); else addText(list, text) }
  const voice = useVoice(addAll)
  const sug = useMemo(() => {
    const p = parseItem(v), q = keyOf(p?.name || v), seen = new Set<string>()
    const have = new Set(its.filter(i => i.list === list && !i.trip && !i.done).map(i => keyOf(i.name)))
    const mine = [...prods].sort((a, b) => (b.at || 0) - (a.at || 0))
    return [...(q ? mine : mine.filter(x => x.staple)), ...(q ? CATALOG : [])].filter(x => { const k = keyOf(x.name); if (seen.has(k) || (!q && have.has(k)) || (q && !k.split(' ').some((_, i, a) => a.slice(i).join(' ').startsWith(q)))) return false; seen.add(k); return true })
      .sort((a, b) => q ? +!keyOf(a.name).startsWith(q) - +!keyOf(b.name).startsWith(q) : 0).slice(0, 6)
  }, [v, prods, its, list])
  const pick = (n: string) => { const p = parseItem(v); addText(list, `${p?.qty ? p.qty + ' ' : ''}${p?.unit ? p.unit + ' ' : ''}${n}`); setV('') }
  return <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 mx-auto max-w-xl px-3 pb-2">
    {focus && sug.length > 0 && <div className="mb-2 flex flex-wrap gap-2 rounded-2xl border border-line bg-card p-2 shadow-lg" onPointerDown={e => e.preventDefault()}>
      {sug.map(s => { const r = recall(s.name); return <button key={s.name} type="button" onClick={() => pick(s.name)} className="min-h-10 rounded-xl bg-soft px-3 text-[15px] text-leaf">{s.name}{r.price > 0 && <span className="ms-2 text-[13px] opacity-80">{sar(r.price)}</span>}</button> })}
    </div>}
    <form onSubmit={e => { e.preventDefault(); if (v.trim()) { addAll(v); setV('') } }} className="flex items-center gap-1 rounded-2xl border border-line bg-card p-1 shadow-[0_4px_20px_rgb(0_0_0/.12)]">
      <input id="add" aria-label="أضف صنفاً" autoComplete="off" enterKeyHint="done" value={voice.on ? voice.live || 'أسمعك…' : v} readOnly={voice.on} onChange={e => setV(e.target.value)}
        onPaste={e => { const t = e.clipboardData.getData('text'); if (t.trim().includes('\n')) { e.preventDefault(); setUI({ sheet: { t: 'paste', list, text: t } }) } }}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} placeholder={name ? `أضف إلى ${name}` : 'أضف صنفاً'} className="h-12 min-w-0 flex-1 bg-transparent px-3 outline-none placeholder:text-mute" />
      {!v && <><button type="button" aria-label="لصق قائمة" onClick={() => setUI({ sheet: { t: 'paste', list } })} className="flex size-11 items-center justify-center rounded-xl text-mute"><ClipboardList size={22} /></button>
        <button type="button" aria-label={voice.on ? 'إيقاف الإملاء' : 'إضافة بالصوت'} onClick={voice.start} className={`flex size-11 items-center justify-center rounded-xl ${voice.on ? 'bg-orange text-white' : 'text-mute'}`}>{voice.on ? <Square size={18} /> : <Mic size={22} />}</button></>}
      <button type="submit" aria-label="إضافة" disabled={!v.trim()} className="flex size-12 items-center justify-center rounded-xl bg-green text-white"><Plus /></button>
    </form>
  </div>
}
