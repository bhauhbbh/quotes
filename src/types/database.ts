export interface Quote {
  id: string
  text: string
  speaker: string | null
  context: string | null
  source_url: string | null
  year: number | null
  created_at: string
}

export interface Reaction {
  id: string
  quote_id: string
  user_id: string
  type: 'unfortunate' | 'heart'
  created_at: string
}

export interface QuoteReactionCount {
  quote_id: string
  type: 'unfortunate' | 'heart'
  cnt: number
}