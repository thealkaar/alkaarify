import { useState, useEffect, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Settings, User, Palette, Volume2, Keyboard, Bell, Shield, Trash2, Loader2, Moon, Sun, Monitor } from 'lucide-react'
import { clsx } from 'clsx'
import { api } from '@/shared/utils/api'
import { useAuth } from '@/features/auth/AuthProvider'
import { useTheme } from './SettingsProvider'
import { useKeyboardShortcuts, DEFAULT_KEYBOARD_SHORTCUTS, getShortcutDisplay } from '@/shared/hooks/useKeyboardShortcuts'
import { Button } from '@/shared/components/Button'
import { Input } from '@/shared/components/Input'
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/components/Card'
import { Modal, ConfirmModal } from '@/shared/components/Modal'
import { Switch } from '@radix-ui/react-switch'
import { Label } from '@radix-ui/react-label'
import { useToast } from '@/shared/context/ToastContext'

export function SettingsPage() {
  const { user, loading: authLoading, logout, refreshUser } = useAuth()
  const { theme, setTheme, systemTheme } = useTheme()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'appearance' | 'playback' | 'shortcuts' | 'account' | 'danger'>('appearance')
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [passwordModalOpen, setPasswordModalOpen] = useState(false)
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' })
  const { error: toastError, success: toastSuccess } = useToast()
  const [changePasswordLoading, setChangePasswordLoading] = useState(false)

  const tabs = [
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'playback', label: 'Playback', icon: Volume2 },
    { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard },
    { id: 'account', label: 'Account', icon: User },
    { id: 'danger', label: 'Danger Zone', icon: Shield },
  ]

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwordForm.new !== passwordForm.confirm) {
      toastError('New passwords do not match')
      return
    }
    if (passwordForm.new.length < 8) {
      toastError('New password must be at least 8 characters')
      return
    }

    setChangePasswordLoading(true)
    try {
      await api.post('/auth/change-password', {
        current_password: passwordForm.current,
        new_password: passwordForm.new,
      })
      toastSuccess('Password changed successfully')
      setPasswordModalOpen(false)
      setPasswordForm({ current: '', new: '', confirm: '' })
    } catch (error: any) {
      toastError(error.response?.data?.error || 'Failed to change password')
    } finally {
      setChangePasswordLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    try {
      await api.delete('/auth/account')
      await logout()
      toastSuccess('Account deleted successfully')
    } catch (error: any) {
      toastError(error.response?.data?.error || 'Failed to delete account')
    }
  }

  if (authLoading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 text-crimson-600 animate-spin" /></div>
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-noir-900 dark:text-pure-white mb-4">Please sign in to access settings</h1>
        <Button onClick={() => {}}>Sign In</Button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-8 pb-32">
      <div>
        <h1 className="text-3xl font-black text-noir-900 dark:text-pure-white tracking-tight font-display">Settings</h1>
        <p className="text-neutral-500 dark:text-neutral-400 mt-1">Customize your Alkaarify experience</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-56 flex-shrink-0">
          <nav className="space-y-1 bg-pure-white dark:bg-noir-800 rounded-2xl border border-pure-border dark:border-noir-700 p-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={clsx(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                  activeTab === tab.id
                    ? 'bg-crimson-50 dark:bg-crimson-950/30 text-crimson-600 dark:text-crimson-400 font-semibold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-noir-700 hover:text-noir-900 dark:hover:text-pure-white'
                )}
              >
                <tab.icon className="w-5 h-5 flex-shrink-0" />
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1">
          {activeTab === 'appearance' && <AppearanceSettings theme={theme} setTheme={setTheme} systemTheme={systemTheme} />}
          {activeTab === 'playback' && <PlaybackSettings />}
          {activeTab === 'shortcuts' && <ShortcutsSettings />}
          {activeTab === 'account' && <AccountSettings user={user} onChangePassword={() => setPasswordModalOpen(true)} />}
          {activeTab === 'danger' && <DangerZoneSettings onDeleteAccount={() => setDeleteConfirmOpen(true)} />}
        </main>
      </div>

      <Modal open={passwordModalOpen} onOpenChange={setPasswordModalOpen} title="Change Password" size="md">
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input label="Current Password" type="password" value={passwordForm.current} onChange={e => setPasswordForm({ ...passwordForm, current: e.target.value })} required />
          <Input label="New Password" type="password" value={passwordForm.new} onChange={e => setPasswordForm({ ...passwordForm, new: e.target.value })} required minLength={8} />
          <Input label="Confirm New Password" type="password" value={passwordForm.confirm} onChange={e => setPasswordForm({ ...passwordForm, confirm: e.target.value })} required />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" onClick={() => setPasswordModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={changePasswordLoading}>Save Changes</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete Account"
        message="This action is irreversible. All your playlists, liked songs, and history will be permanently deleted. Are you sure?"
        confirmText="Delete Account"
        cancelText="Cancel"
        onConfirm={handleDeleteAccount}
        variant="danger"
      />
    </div>
  )
}

function AppearanceSettings({ theme, setTheme, systemTheme }: { theme: string; setTheme: (t: string) => void; systemTheme: string }) {
  const themes = [
    { value: 'light', label: 'Light', icon: Sun, description: 'Always use light mode' },
    { value: 'dark', label: 'Dark', icon: Moon, description: 'Always use dark mode' },
    { value: 'system', label: 'System', icon: Monitor, description: `Follow system (${systemTheme})` },
  ] as const

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-noir-900 dark:text-pure-white mb-2">Theme</h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">Choose your preferred color scheme</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {themes.map((t) => (
          <button
            key={t.value}
            onClick={() => setTheme(t.value)}
            className={clsx(
              'relative p-6 rounded-2xl border-2 transition-all text-left',
              theme === t.value
                ? 'border-crimson-600 dark:border-crimson-400 bg-crimson-50 dark:bg-crimson-950/30 shadow-lg shadow-crimson-600/10 dark:shadow-crimson-400/10'
                : 'border-pure-border dark:border-noir-700 bg-pure-white dark:bg-noir-800 hover:border-crimson-300 dark:hover:border-crimson-700'
            )}
          >
            <div className="flex items-center gap-3 mb-3">
              <t.icon className={clsx('w-6 h-6', theme === t.value ? 'text-crimson-600 dark:text-crimson-400' : 'text-neutral-400 dark:text-neutral-500')} />
              <span className={clsx('font-semibold', theme === t.value ? 'text-noir-900 dark:text-pure-white' : 'text-neutral-700 dark:text-neutral-300')}>
                {t.label}
              </span>
            </div>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">{t.description}</p>
            {theme === t.value && (
              <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-crimson-600 text-white flex items-center justify-center text-xs">
                ✓
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

function PlaybackSettings() {
  const [crossfade, setCrossfade] = useState(false)
  const [autoplay, setAutoplay] = useState(true)
  const [quality, setQuality] = useState<'auto' | 'high' | 'medium' | 'low'>('auto')
  const [normalizeVolume, setNormalizeVolume] = useState(true)

  return (
    <div className="space-y-6">
      <div className="bg-pure-white dark:bg-noir-800 border border-pure-border dark:border-noir-700 rounded-2xl p-6 space-y-6">
        <h3 className="font-semibold text-noir-900 dark:text-pure-white">Audio Quality</h3>
        <div className="space-y-3">
          {(['auto', 'high', 'medium', 'low'] as const).map((q) => (
            <label key={q} className="flex items-center gap-3 p-3 rounded-xl border border-pure-border dark:border-noir-700 hover:bg-neutral-50 dark:hover:bg-noir-700 cursor-pointer transition-colors">
              <input type="radio" name="quality" value={q} checked={quality === q} onChange={() => setQuality(q)} className="text-crimson-600 focus:ring-crimson-500" />
              <span className="font-medium text-noir-900 dark:text-pure-white capitalize">{q}</span>
              <span className="text-xs text-neutral-500 dark:text-neutral-400 ml-auto">
                {q === 'auto' ? 'Adaptive' : q === 'high' ? 'Best quality' : q === 'medium' ? 'Balanced' : 'Data saver'}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="bg-pure-white dark:bg-noir-800 border border-pure-border dark:border-noir-700 rounded-2xl p-6 space-y-4">
        <h3 className="font-semibold text-noir-900 dark:text-pure-white">Playback Options</h3>
        <div className="space-y-4">
          <label className="flex items-center justify-between">
            <div>
              <p className="font-medium text-noir-900 dark:text-pure-white">Autoplay next</p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">Automatically play the next track in queue</p>
            </div>
            <Switch checked={autoplay} onCheckedChange={setAutoplay} />
          </label>
          <label className="flex items-center justify-between">
            <div>
              <p className="font-medium text-noir-900 dark:text-pure-white">Crossfade</p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">Smoothly transition between tracks (3s)</p>
            </div>
            <Switch checked={crossfade} onCheckedChange={setCrossfade} />
          </label>
          <label className="flex items-center justify-between">
            <div>
              <p className="font-medium text-noir-900 dark:text-pure-white">Normalize volume</p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">Make all tracks play at consistent volume</p>
            </div>
            <Switch checked={normalizeVolume} onCheckedChange={setNormalizeVolume} />
          </label>
        </div>
      </div>
    </div>
  )
}

function ShortcutsSettings() {
  return (
    <div className="space-y-6">
      <div className="bg-pure-white dark:bg-noir-800 border border-pure-border dark:border-noir-700 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-pure-border dark:border-noir-700 bg-pure-canvas dark:bg-noir-900">
          <h3 className="font-semibold text-noir-900 dark:text-pure-white">Keyboard Shortcuts</h3>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">Press keys anywhere in the app to control playback</p>
        </div>
        <div className="divide-y divide-pure-border dark:divide-noir-700">
          {DEFAULT_KEYBOARD_SHORTCUTS.map((shortcut) => (
            <div key={shortcut.action} className="flex items-center justify-between px-4 py-3 hover:bg-neutral-50 dark:hover:bg-noir-700">
              <div className="flex items-center gap-4">
                <kbd className="px-2.5 py-1.5 bg-neutral-100 dark:bg-noir-700 border border-neutral-300 dark:border-noir-600 rounded font-mono text-xs font-medium text-noir-900 dark:text-pure-white">
                  {getShortcutDisplay(shortcut)}
                </kbd>
                <span className="text-sm text-noir-900 dark:text-pure-white">{shortcut.description}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AccountSettings({ user, onChangePassword }: { user: { id: string; username: string; email?: string }; onChangePassword: () => void }) {
  return (
    <div className="space-y-6">
      <div className="bg-pure-white dark:bg-noir-800 border border-pure-border dark:border-noir-700 rounded-2xl p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-crimson-600 to-crimson-900 flex items-center justify-center text-white font-black text-2xl">
            {user.username[0].toUpperCase()}
          </div>
          <div>
            <h3 className="text-xl font-bold text-noir-900 dark:text-pure-white">{user.username}</h3>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">@{user.username}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-noir-900 rounded-xl">
            <div>
              <p className="font-medium text-noir-900 dark:text-pure-white">Email</p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">{user.email || 'Not set'}</p>
            </div>
            <Button variant="outline" size="sm">Update</Button>
          </div>

          <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-noir-900 rounded-xl">
            <div>
              <p className="font-medium text-noir-900 dark:text-pure-white">Password</p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">Last changed recently</p>
            </div>
            <Button variant="outline" size="sm" onClick={onChangePassword}>Change</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function DangerZoneSettings({ onDeleteAccount }: { onDeleteAccount: () => void }) {
  return (
    <div className="space-y-6">
      <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-xl bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-red-900 dark:text-red-100">Danger Zone</h3>
            <p className="text-sm text-red-700 dark:text-red-300">Irreversible actions that permanently delete your data</p>
          </div>
        </div>

        <Button variant="danger" fullWidth onClick={onDeleteAccount} className="w-full">
          <Trash2 className="w-4 h-4" />
          <span>Delete Account Permanently</span>
        </Button>

        <p className="text-xs text-red-600 dark:text-red-400 text-center">
          This will permanently delete your account, all playlists, liked songs, and listening history. This action cannot be undone.
        </p>
      </div>
    </div>
  )
}
