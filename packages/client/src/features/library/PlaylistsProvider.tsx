import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/utils/api'
import { type Playlist } from '@alkaarify/core'
import { Modal } from '@/shared/components/Modal'
import { Input } from '@/shared/components/Input'
import { Button } from '@/shared/components/Button'
import { Loader2 } from 'lucide-react'

interface PlaylistsContextType {
  playlists: Playlist[]
  loading: boolean
  modalOpen: boolean
  editingPlaylist: Playlist | null
  openCreateModal: () => void
  openEditModal: (playlist: Playlist) => void
  closeModal: () => void
  handleSavePlaylist: (name: string, description: string) => Promise<boolean>
  handleDeletePlaylist: (playlistId: string) => Promise<boolean>
  handleAddSong: (playlistId: string, song: { videoId: string; title: string; artist: string; thumbnailUrl: string; duration: string; durationSec: number }) => Promise<boolean>
  refreshPlaylists: () => Promise<void>
}

const PlaylistsContext = createContext<PlaylistsContextType | null>(null)

export function PlaylistsProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingPlaylist, setEditingPlaylist] = useState<Playlist | null>(null)

  const { data: playlists = [], isLoading, refetch } = useQuery({
    queryKey: ['playlists'],
    queryFn: async () => {
      const res = await api.get('/playlists')
      return res.data.playlists as Playlist[]
    },
    staleTime: 1000 * 60 * 5,
  })

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; description: string }) => {
      const res = await api.post('/playlists', data)
      return res.data.playlist
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] })
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, name, description }: { id: string; name: string; description: string }) => {
      await api.patch(`/playlists/${id}`, { name, description })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/playlists/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] })
    },
  })

  const addSongMutation = useMutation({
    mutationFn: async ({ playlistId, song }: { playlistId: string; song: { videoId: string; title: string; artist: string; thumbnailUrl: string; duration: string; durationSec: number } }) => {
      await api.post(`/playlists/${playlistId}/songs`, song)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] })
    },
  })

  const openCreateModal = useCallback(() => {
    setEditingPlaylist(null)
    setModalOpen(true)
  }, [])

  const openEditModal = useCallback((playlist: Playlist) => {
    setEditingPlaylist(playlist)
    setModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setModalOpen(false)
    setEditingPlaylist(null)
  }, [])

  const handleSavePlaylist = useCallback(async (name: string, description: string) => {
    try {
      if (editingPlaylist) {
        await updateMutation.mutateAsync({ id: editingPlaylist.id, name, description })
      } else {
        await createMutation.mutateAsync({ name, description })
      }
      closeModal()
      return true
    } catch {
      return false
    }
  }, [editingPlaylist, createMutation, updateMutation, closeModal])

  const handleDeletePlaylist = useCallback(async (playlistId: string) => {
    try {
      await deleteMutation.mutateAsync(playlistId)
      return true
    } catch {
      return false
    }
  }, [deleteMutation])

  const handleAddSong = useCallback(async (playlistId: string, song: { videoId: string; title: string; artist: string; thumbnailUrl: string; duration: string; durationSec: number }) => {
    try {
      await addSongMutation.mutateAsync({ playlistId, song })
      return true
    } catch {
      return false
    }
  }, [addSongMutation])

  const refreshPlaylists = useCallback(async () => {
    await refetch()
  }, [refetch])

  return (
    <PlaylistsContext.Provider
      value={{
        playlists,
        loading: isLoading,
        modalOpen,
        editingPlaylist,
        openCreateModal,
        openEditModal,
        closeModal,
        handleSavePlaylist,
        handleDeletePlaylist,
        handleAddSong,
        refreshPlaylists,
      }}
    >
      {children}
      <PlaylistModal />
    </PlaylistsContext.Provider>
  )
}

export function usePlaylists() {
  const context = useContext(PlaylistsContext)
  if (!context) throw new Error('usePlaylists must be used within a PlaylistsProvider')
  return context
}

function PlaylistModal() {
  const { modalOpen, closeModal, editingPlaylist, handleSavePlaylist } = usePlaylists()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (modalOpen) {
      setName(editingPlaylist?.name || '')
      setDescription(editingPlaylist?.description || '')
    }
  }, [modalOpen, editingPlaylist])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    const success = await handleSavePlaylist(name.trim(), description.trim())
    if (success) setSaving(false)
  }

  if (!modalOpen) return null

  return (
    <Modal
      open={modalOpen}
      onOpenChange={closeModal}
      title={editingPlaylist ? 'Edit Playlist' : 'Create Playlist'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Playlist Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="My Awesome Playlist"
          required
          autoFocus
          maxLength={100}
        />
        <Input
          label="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="A collection of my favorite tracks"
          maxLength={500}
        />
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="ghost" onClick={closeModal} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : editingPlaylist ? 'Save' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
