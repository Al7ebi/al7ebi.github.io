import { ShoppingBasket } from 'lucide-react'
import { Btn, Card } from './kit'
import { JoinForm } from './Sheets'
import { fmt } from './Family'
import { copy, IOS, PWA } from '../app/device'

/** التطبيق خاص بالعائلة: لا يظهر شيء قبل رمزها. */
export function Gate({ code }: { code: string }) {
  return <main className="mx-auto min-h-dvh max-w-xl">
    <header className="rounded-b-[2rem] bg-deep px-6 pb-8 pt-[max(2.5rem,env(safe-area-inset-top))] text-white"><ShoppingBasket size={40} strokeWidth={1.6} /><h1 className="mt-4 text-3xl">مقاضي البيت</h1><p className="mt-1 text-lg opacity-90">خاص بالعائلة. ادخل برمز الدعوة.</p></header>
    <div className="space-y-5 px-5 py-6">
      {IOS && !PWA && <Card className="space-y-3 bg-peach p-4 text-rust"><p className="font-bold">على الآيفون ثبّته أولاً لتصلك الإشعارات</p><p className="text-[15px]">افتح الصفحة في سفاري، اضغط مشاركة ثم «إضافة إلى الشاشة الرئيسية». افتح التطبيق من أيقونته وأدخل الرمز هناك.</p>{code && <Btn kind="line" className="w-full bg-card" onClick={() => copy(fmt(code), 'نُسخ الرمز، الصقه في التطبيق المثبّت')}>انسخ الرمز {<bdi dir="ltr">{fmt(code)}</bdi>}</Btn>}</Card>}
      <JoinForm key={code} code={code ? fmt(code) : ''} />
    </div></main>
}
