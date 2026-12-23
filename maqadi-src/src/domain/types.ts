export type Kind = 'list' | 'item' | 'prod' | 'stock' | 'trip' | 'budget' | 'store' | 'member' | 'photo' | 'act'
export type Role = 'admin' | 'member' | 'adder'
export type Unit = 'حبة' | 'كيلو' | 'كرتون' | 'ربطة' | 'لتر' | 'علبة' | 'كيس'
export const UNITS: Unit[] = ['حبة', 'كيلو', 'كرتون', 'ربطة', 'لتر', 'علبة', 'كيس']
export type Pri = 'urgent' | 'normal' | 'maybe'
export const PRI: Record<Pri, string> = { urgent: 'عاجل', normal: 'عادي', maybe: 'إن توفر' }
export const ROLES: Record<Role, string> = { admin: 'مدير', member: 'يضيف ويشتري', adder: 'يضيف فقط' }

export interface List { id: string; name: string; icon: string; order: number; store?: string; day?: number; time?: string }
export interface Item {
  id: string; list: string; name: string; qty: number; unit: Unit; aisle: string; pri: Pri; price: number
  note?: string; photo?: string; by: string; at: number; editBy?: string; editAt?: number
  done?: boolean; doneAt?: number; doneBy?: string; later?: boolean; trip?: string
}
/** ذاكرة الصنف: ما اعتاد البيت عليه من كمية وسعر. */
export interface Prod { id: string; name: string; aisle: string; unit: Unit; qty: number; price: number; staple?: boolean; at: number }
export type StockState = 'ok' | 'low' | 'out'
export interface Stock { id: string; name: string; aisle: string; state: StockState; place: 'kitchen' | 'store'; exp?: string; at: number; by: string }
export interface Trip { id: string; list: string; name: string; at: number; total: number; est: number; n: number; by: string; receipt?: string }
export interface Budget { id: string; month: number; week: number }
export interface Store { id: string; name: string; order: string[] }
export interface Member { id: string; name: string; color: string; role: Role }
export interface Act { id: string; text: string; by: string; at: number }
