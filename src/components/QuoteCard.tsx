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
      'flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2'

    if (type === 'unfortunate') {
      return hasReacted
        ? `${baseClass} bg-red-100 text-red-800 border-2 border-red-200 focus:ring-red-500`
        : `${baseClass} bg-gray-100 text-gray-700 border-2 border-transparent hover:bg-red-50 hover:text-red-700 focus:ring-red-500`
    } else {
      return hasReacted
        ? `${baseClass} bg-pink-100 text-pink-800 border-2 border-pink-200 focus:ring-pink-500`
        : `${baseClass} bg-gray-100 text-gray-700 border-2 border-transparent hover:bg-pink-50 hover:text-pink-700 focus:ring-pink-500`
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-200">
      <blockquote className="text-lg md:text-xl font-serif text-gray-900 leading-relaxed mb-4">
        "{quote.text}"
      </blockquote>

      <div className="flex flex-col gap-2 mb-6">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="font-medium">{quote.speaker || 'Anonymous'}</span>
          {quote.year && (
            <>
              <span>•</span>
              <span>{quote.year}</span>
            </>
          )}
        </div>

        {quote.context && (
          <p className="text-sm text-gray-500 italic">{quote.context}</p>
        )}

        {quote.source_url && (
          <a
            href={quote.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-indigo-600 hover:text-indigo-800 underline"
          >
            Source
          </a>
        )}
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => handleReaction('unfortunate')}
          disabled={loading === 'unfortunate'}
          className={getButtonClass('unfortunate', userReactions.has('unfortunate'))}
          aria-label={`Mark as unfortunate (${reactionCounts.unfortunate})`}
        >
          {loading === 'unfortunate' ? (
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className="text-lg">😬</span>
          )}
          <span className="text-sm font-semibold">{reactionCounts.unfortunate}</span>
        </button>

        <button
          onClick={() => handleReaction('heart')}
          disabled={loading === 'heart'}
          className={getButtonClass('heart', userReactions.has('heart'))}
          aria-label={`Like (${reactionCounts.heart})`}
        >
          {loading === 'heart' ? (
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className="text-lg">{userReactions.has('heart') ? '❤️' : '🤍'}</span>
          )}
          <span className="text-sm font-semibold">{reactionCounts.heart}</span>
        </button>
      </div>
    </div>
  )
}