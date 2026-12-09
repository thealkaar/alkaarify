import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/utils/api'
import { type Track } from '@alkaarify/core'

interface LikesContextType {
  likedVideoIds: Set<string>
  likedSongs: Track[]
  loading: boolean
  isLiked: (videoId: string) => boolean
  toggleLike: (song: Track) => Promise<void>
  refreshLikes: () => Promise<void>
}

const LikesContext = createContext<LikesContextType | null>(null)

export function LikesProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [likedVideoIds, setLikedVideoIds] = useState<Set<string>>(new Set())
  const [likedSongs, setLikedSongs] = useState<Track[]>([])

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['likes'],
    queryFn: async () => {
      const res = await api.get('/likes')
      return res.data.likes as Track[]
    },
    staleTime: 1000 * 60 * 5,
  })

  useEffect(() => {
    if (data) {
      setLikedSongs(data)
      setLikedVideoIds(new Set(data.map(s => s.videoId)))
    }
  }, [data])

  const toggleLike = useMutation({
    mutationFn: async (song: Track) => {
      const currentlyLiked = likedVideoIds.has(song.videoId)
      if (currentlyLiked) {
        await api.delete(`/likes/${song.videoId}`)
      } else {
        await api.post('/likes', song)
      }
      return { song, currentlyLiked }
    },
    onMutate: async (song) => {
      await queryClient.cancelQueries({ queryKey: ['likes'] })
      const previousLikes = queryClient.getQueryData<Track[]>(['likes'])
      const currentlyLiked = likedVideoIds.has(song.videoId)

      queryClient.setQueryData<Track[]>(['likes'], old => {
        if (!old) return old
        if (currentlyLiked) {
          return old.filter(s => s.videoId !== song.videoId)
        }
        return [song, ...old]
      })

      setLikedVideoIds(prev => {
        const next = new Set(prev)
        if (currentlyLiked) next.delete(song.videoId)
        else next.add(song.videoId)
        return next
      })

      return { previousLikes }
    },
    onError: (_err, _song, context) => {
      if (context?.previousLikes) {
        queryClient.setQueryData(['likes'], context.previousLikes)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['likes'] })
    },
  })

  const isLiked = useCallback((videoId: string) => {
    return likedVideoIds.has(videoId)
  }, [likedVideoIds])

  const handleToggleLike = useCallback(async (song: Track) => {
    await toggleLike.mutateAsync(song)
  }, [toggleLike])

  const refreshLikes = useCallback(async () => {
    await refetch()
  }, [refetch])

  return (
    <LikesContext.Provider
      value={{
        likedVideoIds,
        likedSongs,
        loading: isLoading,
        isLiked,
        toggleLike: handleToggleLike,
        refreshLikes,
      }}
    >
      {children}
    </LikesContext.Provider>
  )
}

export function useLikes() {
  const context = useContext(LikesContext)
  if (!context) throw new Error('useLikes must be used within a LikesProvider')
  return context
}