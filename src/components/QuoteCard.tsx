'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Quote, QuoteReactionCount } from '@/types/database'
import type { User } from '@supabase/supabase-js'

interface QuoteCardProps {
  quote: Quote
}

export function QuoteCard({ quote }: QuoteCardProps) {
  const [user, setUser] = useState<User | null>(null)
  const [reactionCounts, setReactionCounts] = useState<Record<string, number>>({
    unfortunate: 0,
    heart: 0,
  })
  const [userReactions, setUserReactions] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState<string | null>(null)

  useEffect(() => {
    getUser()
    fetchReactionCounts()
    if (user) {
      fetchUserReactions()
    }
  }, [user])

  const getUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    setUser(user)
  }

  const fetchReactionCounts = async () => {
    try {
      const { data, error } = await supabase
        .from('quote_reaction_counts')
        .select('type, cnt')
        .eq('quote_id', quote.id)

      if (error) throw error

      const counts = { unfortunate: 0, heart: 0 }
      data?.forEach((row: any) => {
        counts[row.type as 'unfortunate' | 'heart'] = row.cnt
      })
      setReactionCounts(counts)
    } catch (error) {
      console.error('Error fetching reaction counts:', error)
    }
  }

  const fetchUserReactions = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('reactions')
        .select('type')
        .eq('quote_id', quote.id)
        .eq('user_id', user.id)

      if (error) throw error

      const reactions = new Set(data?.map((r) => r.type) || [])
      setUserReactions(reactions)
    } catch (error) {
      console.error('Error fetching user reactions:', error)
    }
  }

  const handleReaction = async (type: 'unfortunate' | 'heart') => {
    if (!user) {
      alert('Please sign in to react')
      return
    }

    setLoading(type)

    try {
      const hasReacted = userReactions.has(type)

      if (hasReacted) {
        const { error } = await supabase
          .from('reactions')
          .delete()
          .eq('quote_id', quote.id)
          .eq('user_id', user.id)
          .eq('type', type)

        if (error) throw error

        setUserReactions((prev) => {
          const next = new Set(prev)
          next.delete(type)
          return next
        })

        setReactionCounts((prev) => ({
          ...prev,
          [type]: Math.max(0, prev[type] - 1),
        }))
      } else {
        const { error } = await supabase
          .from('reactions')
          .insert([
            {
              quote_id: quote.id,
              user_id: user.id,
              type,
            },
          ])

        if (error) throw error

        setUserReactions((prev) => new Set([...prev, type]))

        setReactionCounts((prev) => ({
          ...prev,
          [type]: prev[type] + 1,
        }))
      }
    } catch (error) {
      console.error('Error handling reaction:', error)
    } finally {
      setLoading(null)
    }
  }

  const getButtonClass = (type: string, hasReacted: boolean) => {
    const baseClass =
      'reaction-button flex items-center gap-2 px-5 py-2.5 rounded-full font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 transform hover:scale-105 active:scale-95 shadow-sm'

    if (type === 'unfortunate') {
      return hasReacted
        ? `${baseClass} bg-gradient-to-r from-red-400 to-orange-400 text-white shadow-lg shadow-red-200 focus:ring-red-500`
        : `${baseClass} bg-white text-gray-700 border border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-300 focus:ring-red-500`
    } else {
      return hasReacted
        ? `${baseClass} bg-gradient-to-r from-pink-400 to-rose-400 text-white shadow-lg shadow-pink-200 focus:ring-pink-500`
        : `${baseClass} bg-white text-gray-700 border border-gray-200 hover:bg-pink-50 hover:text-pink-600 hover:border-pink-300 focus:ring-pink-500`
    }
  }

  return (
    <div className="group relative animate-scale-in">
      {/* Background gradient */}
      <div className="absolute -inset-1 bg-gradient-to-r from-purple-300 via-blue-300 to-purple-300 rounded-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 blur"></div>
      
      {/* Main card */}
      <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl border border-white/50 p-8 hover:bg-white/95 transition-all duration-300">
        {/* Quote mark decoration */}
        <div className="absolute -top-2 -left-2 text-6xl text-purple-200 font-serif leading-none select-none">"</div>
        
        {/* Quote text */}
        <blockquote className="relative z-10 text-xl md:text-2xl font-serif text-gray-800 leading-relaxed mb-6 text-balance">
          {quote.text}
        </blockquote>

        {/* Quote details */}
        <div className="flex flex-col gap-3 mb-8">
          <div className="flex flex-wrap items-center gap-3 text-gray-600">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full"></div>
              <span className="font-semibold text-gray-800">{quote.speaker || 'Anonymous'}</span>
            </div>
            
            {quote.year && (
              <div className="flex items-center gap-2">
                <span className="text-gray-400">•</span>
                <span className="text-sm font-medium bg-gray-100 px-2 py-1 rounded-full">{quote.year}</span>
              </div>
            )}
          </div>

          {quote.context && (
            <p className="text-sm text-gray-500 italic font-medium bg-purple-50/50 px-3 py-2 rounded-lg border-l-2 border-purple-200">
              {quote.context}
            </p>
          )}

          {quote.source_url && (
            <a
              href={quote.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-purple-600 hover:text-purple-700 font-medium transition-colors"
            >
              <span>View Source</span>
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}
        </div>

        {/* Reaction buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => handleReaction('unfortunate')}
            disabled={loading === 'unfortunate'}
            className={getButtonClass('unfortunate', userReactions.has('unfortunate'))}
            aria-label={`Mark as unfortunate (${reactionCounts.unfortunate})`}
          >
            {loading === 'unfortunate' ? (
              <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="text-xl">😬</span>
            )}
            <span className="font-semibold">{reactionCounts.unfortunate}</span>
          </button>

          <button
            onClick={() => handleReaction('heart')}
            disabled={loading === 'heart'}
            className={getButtonClass('heart', userReactions.has('heart'))}
            aria-label={`Like (${reactionCounts.heart})`}
          >
            {loading === 'heart' ? (
              <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="text-xl">{userReactions.has('heart') ? '❤️' : '🤍'}</span>
            )}
            <span className="font-semibold">{reactionCounts.heart}</span>
          </button>
        </div>
      </div>
    </div>
  )
}