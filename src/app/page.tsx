'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { QuoteCard } from '@/components/QuoteCard'
import { AuthButton } from '@/components/AuthButton'
import type { Quote } from '@/types/database'

export default function Home() {
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQuotes()
  }, [])

  const fetchQuotes = async () => {
    try {
      const { data, error } = await supabase
        .from('quotes')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setQuotes(data || [])
    } catch (error) {
      console.error('Error fetching quotes:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Unfortunate Quotes
          </h1>
          <p className="text-lg text-gray-600 mb-6">
            A collection of amusing quotes by public figures
          </p>
          <AuthButton />
        </header>

        <div className="grid gap-6 md:gap-8">
          {quotes.map((quote) => (
            <QuoteCard key={quote.id} quote={quote} />
          ))}
        </div>

        {quotes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No quotes available yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}