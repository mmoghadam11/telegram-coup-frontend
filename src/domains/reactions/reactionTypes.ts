export interface ReactionItem {
  id: string
  glyph: string
  label: string
  category: string
  comments: string[]
  price: number
  mature: boolean
  active: boolean
  sort: number
}

export interface PremiumCurrency { name: string; glyph: string }

export interface PlayerReactionItem extends ReactionItem { owned: boolean }
export interface AdminReactionItem extends ReactionItem { ownerCount: number }

export interface PlayerReactionsResponse {
  selection: string[]
  catalog: PlayerReactionItem[]
  categories: Record<string, string>
  currency: PremiumCurrency
  max: number
}

export interface AdminReactionsResponse {
  reactions: AdminReactionItem[]
  categories: Record<string, string>
  currency: PremiumCurrency
}

// فرمی که ادمین پر می‌کند (قیمت و ترتیب به‌صورت متن، چون داخل input هستند)
export interface ReactionFormValues {
  id: string
  glyph: string
  label: string
  category: string
  comments: string[]
  price: string
  mature: boolean
  active: boolean
  sort: string
}