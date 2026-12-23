import { expect, test } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import { parseItem, parseMany } from '../src/domain/parse'
import { classify } from '../src/domain/aisles'

const short = (t: string) => parseMany(t).map(p => [p.name, p.qty, p.unit].filter(x => x !== undefined).join('|'))
test('تحويل النص إلى أصناف', () => {
  expect(short('السلام عليكم\n٢ كيلو طماطم\n- حليب قليل الدسم ٣ لتر\n• خبز وبيض وجبن\nنص كيلو لحم مفروم\nكرتونين مويه\nبصل، ثوم، ليمون 2 كيلو\n3 أكياس نفايات')).toEqual(
    ['طماطم|2|كيلو', 'حليب قليل الدسم|3|لتر', 'خبز', 'بيض', 'جبن', 'لحم مفروم|0.5|كيلو', 'مويه|2|كرتون', 'بصل', 'ثوم', 'ليمون|2|كيلو', 'أكياس نفايات|3'])
  expect(short('[12/22/26, 5:10:11 PM] أم علي: حبتين خس\n12/22/2026, 17:10 - سارة: لبن x4')).toEqual(['خس|2|حبة', 'لبن|4'])
  expect(short('ورق عنب\nحليب و ٢ خبز\nجبن وزيتون\nزيت زيتون')).toEqual(['ورق عنب', 'حليب', 'خبز|2', 'جبن', 'زيتون', 'زيت زيتون'])
  expect(parseItem('جبن (كيري) 15 ريال ضروري')).toMatchObject({ name: 'جبن', note: 'كيري', price: 15, pri: 'urgent' })
  expect(parseItem('فراولة إن توفر')).toMatchObject({ name: 'فراولة', pri: 'maybe' })
  expect(parseItem('1.5 كيلو موز')).toMatchObject({ name: 'موز', qty: 1.5, unit: 'كيلو' })
  expect(parseItem('علبة تونة')).toMatchObject({ name: 'تونة', unit: 'علبة' })
})
test('التصنيف', () => {
  const m: Record<string, string> = { 'عصير برتقال': 'drinks', 'معجون طماطم': 'canned', 'معجون أسنان': 'care', 'زيت زيتون': 'pantry', 'زيتون أسود': 'canned', 'صابون صحون فيري': 'clean', 'بطاطس مجمدة': 'frozen', 'الحليب': 'dairy', 'بنادول': 'pharma', 'شي غريب': 'other', 'خبز برجر': 'bakery', 'حليب أطفال': 'baby' }
  for (const k in m) expect([k, classify(k).aisle]).toEqual([k, m[k]])
})
test('قاعدة المزامنة: الدمج والصلاحيات', async () => {
  const db = new PGlite(); await db.exec(readFileSync('tests/stub.sql', 'utf8')); await db.exec(readFileSync('supabase/schema.sql', 'utf8')); const su = async (q: string) => { await db.exec('reset role'); const r = await db.query<any>(q); await db.exec('set role anon'); return r.rows }
  const call = async (q: string, a: any[]) => Object.values((await db.query<any>(q, a)).rows[0])[0] as any
  const sync = (k: string, since: number, docs: any[] = []) => call('select public.maqadi_sync($1,$2,$3::jsonb)', [k, since, JSON.stringify(docs)])
  const { key } = (await su('select public.maqadi_create() r'))[0].r, t = Date.now() - 1000
  const d = (v: any, ts: number, id = 'a', k = 'item') => ({ k, id, v, t: Object.fromEntries(Object.keys(v).map(f => [f, ts])) })
  const a = await sync(key, 0, [d({ name: 'حليب', qty: 1, done: false }, t)]); expect(a.role).toBe('admin')
  // شخصان يعدلان نفس الصنف: لا يضيع تعديل أي منهما، والأقدم لا يغلب الأحدث
  await sync(a.keys.member, 0, [d({ qty: 3 }, t + 10)]); const b = await sync(key, a.since, [d({ done: true }, t + 20), d({ qty: 9 }, t + 5)])
  expect(b.docs.at(-1).v).toEqual({ name: 'حليب', qty: 3, done: true })
  // يضيف فقط
  const c = await sync(a.keys.adder, 0, [d({ done: false }, t + 99), d({ name: 'لبن' }, t, 'b'), d({ name: 'س' }, t, 'l', 'list')])
  expect(c.role).toBe('adder'); expect(c.keys).toBeNull(); expect(c.docs.map((x: any) => x.id).sort()).toEqual(['a', 'b']); expect(c.docs.find((x: any) => x.id === 'a').v.done).toBe(true)
  const e = await sync(a.keys.member, 0, [d({ month: 5 }, t, 'main', 'budget')]); expect(e.docs.some((x: any) => x.k === 'budget')).toBe(false)
  await expect(sync('000000000000', 0)).rejects.toThrow('bad_code'); await expect(db.query('select * from public.docs')).rejects.toThrow('permission denied')
  // الإنشاء والإرسال مقفلان أمام المفتاح العام
  for (const q of ['select public.maqadi_create()', 'select public.maqadi_remind()', "select public.maqadi_send(gen_random_uuid(),'','x','t')", 'select * from public.push_conf']) await expect(db.query(q)).rejects.toThrow('permission denied')
  // الإشعارات: لغير صاحب الحدث، وتذكير الموعد بتوقيت الرياض
  const push = (k: string, m: string, e: string, on = true) => call('select public.maqadi_push($1,$2,$3,$4,$5,$6)', [k, m, e, 'p', 'a', on])
  await su("update public.push_conf set url = 'http://x'")
  await push(key, 'me', 'https://fcm.googleapis.com/a'); await expect(push(key, 'me', 'https://evil.com/a')).rejects.toThrow('bad_endpoint')
  const act = (by: string, id: string) => sync(a.keys.member, 0, [d({ text: 'أضاف حليب', by, at: Date.now() }, t, id, 'act')])
  await act('me', 'x1'); expect(await su('select * from net.log')).toHaveLength(0)
  await act('sara', 'x2'); expect((await su('select body from net.log'))[0].body).toMatchObject({ by: 'sara', text: 'أضاف حليب' })
  await sync(key, 0, [d({ name: 'الأسبوعية', day: 4, time: '17:00' }, t, 'week', 'list'), d({ name: 'لبن', list: 'week' }, t, 'w1')])
  await su("select public.maqadi_remind('2026-12-24 14:01Z')"); expect(await su('select * from net.log')).toHaveLength(1)
  await su("select public.maqadi_remind('2026-12-24 14:00Z')"); expect((await su('select body from net.log'))[1].body.text).toBe('حان موعد تسوق الأسبوعية: 1 صنف بانتظارك')
  await push(a.keys.member, 'khalid', 'https://web.push.apple.com/b')
  await expect(call('select public.maqadi_rotate($1,$2)', [a.keys.member, 'member'])).rejects.toThrow('bad_code')
  const n = await call('select public.maqadi_rotate($1,$2)', [key, 'member']); await expect(sync(a.keys.member, 0)).rejects.toThrow('bad_code'); expect((await sync(n, 0)).role).toBe('member')
  expect((await su('select member from public.push_subs')).map((r: any) => r.member)).toEqual(['me']) // من أُخرج لا تصله إشعارات
})
