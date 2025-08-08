'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { QuoteCard } from '@/components/QuoteCard'
import { AuthButton } from '@/components/AuthButton'
import { Footer } from '@/components/Footer'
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
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-blue-400 rounded-full animate-spin animate-pulse"></div>
          </div>
          <p className="mt-4 text-gray-600 font-medium">Loading quotes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-100/50 to-blue-100/50"></div>
        <div className="relative max-w-6xl mx-auto px-4 py-16 md:py-24">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-purple-200/50">
              <span className="text-2xl">💬</span>
              <span className="text-sm font-medium text-purple-700">Quotes Collection</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-purple-600 via-purple-700 to-blue-600 bg-clip-text text-transparent mb-6">
              Unfortunate Quotes
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              A curated collection of amusing, awkward, and unexpectedly honest quotes from public figures
            </p>
            
            <div className="mb-8">
              <AuthButton />
            </div>
            
            <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                <span>Anonymous reactions</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                <span>Privacy-first</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                <span>Public reading</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quotes Section */}
      <div className="max-w-4xl mx-auto px-4 pb-16">
        {quotes.length > 0 ? (
          <div className="space-y-8">
            {quotes.map((quote, index) => (
              <div 
                key={quote.id} 
                className="animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <QuoteCard quote={quote} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📝</div>
            <p className="text-xl text-gray-500 mb-2">No quotes available yet</p>
            <p className="text-gray-400">Check back soon for more unfortunate moments!</p>
          </div>
        )}
      </div>
      
      <Footer />
    </div>
  )
}