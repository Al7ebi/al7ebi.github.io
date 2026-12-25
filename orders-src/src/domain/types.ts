export type Kind = 'group' | 'item' | 'trip' | 'member' | 'act'
export type Role = 'admin' | 'member' | 'adder'
export type Unit = 'حبة' | 'كيلو' | 'كرتون' | 'ربطة' | 'لتر' | 'علبة' | 'كيس'
export type Pri = 'urgent' | 'normal' | 'maybe'
export interface Line { name: string; qty?: number; unit?: string; note?: string }
/** مقاضٍ باسمها: الصيدلية، العزيمة… والرمز الفارغ هو الطلبات العامة. */
export interface Group { id: string; name: string; at: number }
/** طلب في القائمة الحالية. got: أُخذ وينتظر الحفظ في الطلبات السابقة. */
export interface Item extends Line { id: string; group?: string; by: string; at: number; got?: boolean; gotBy?: string; gotAt?: number }
export interface Trip { id: string; title?: string; at: number; by: string; lines: Line[] }
export interface Member { id: string; name: string; color: string }
