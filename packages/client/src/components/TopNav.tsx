import { Link, useNavigate } from '@tanstack/react-router'
import { useState, useRef, useEffect } from 'react'
import { clsx } from 'clsx'
import { Search, Menu, X, Sun, Moon, Bell, User, LogOut, Settings } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { SimpleDropdown } from '@/shared/components/DropdownMenu'
import { useAuth } from '@/features/auth/AuthProvider'
import { useTheme } from '@/features/settings/SettingsProvider'
import { SearchBar } from '@/features/search/SearchBar'

export function TopNav() {
  const { user, logout } = useAuth()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearchSubmit = (query: string) => {
    if (query.trim()) {
      navigate({ to: '/search', search: { q: query.trim() } })
      setSearchOpen(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-pure-white/80 dark:bg-noir-900/80 backdrop-blur-2xl border-b border-pure-border dark:border-noir-700">
      <div className="flex h-16 items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-crimson-800 to-crimson-900 flex items-center justify-center">
              <span className="text-white font-black text-base">A</span>
            </div>
          </Link>
        </div>

        <div ref={searchRef} className="flex-1 max-w-xl lg:max-w-2xl mx-4 lg:mx-0">
          <SearchBar
            initialQuery={searchQuery}
            onSearch={handleSearchSubmit}
            placeholder="Search songs, artists, albums..."
            autoFocus={searchOpen}
          />
        </div>

        <div className="flex items-center gap-2 lg:gap-4">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <SimpleDropdown
            trigger={
              <button className="p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                <Bell className="w-5 h-5" />
              </button>
            }
            items={[
              { label: 'Notifications', onClick: () => {}, icon: <Bell className="w-4 h-4" /> },
            ]}
          />

          {user ? (
            <SimpleDropdown
              trigger={
                <button className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-crimson-800 to-crimson-900 flex items-center justify-center text-white font-semibold text-sm">
                    {user.username[0].toUpperCase()}
                  </div>
                  <span className="hidden sm:block font-medium text-noir-900 dark:text-pure-white">{user.username}</span>
                </button>
              }
              items={[
                { label: 'Profile', onClick: () => navigate({ to: '/settings' }), icon: <User className="w-4 h-4" /> },
                { label: 'Settings', onClick: () => navigate({ to: '/settings' }), icon: <Settings className="w-4 h-4" /> },
                { label: 'Logout', onClick: logout, icon: <LogOut className="w-4 h-4" />, variant: 'danger' },
              ]}
              align="end"
            />
          ) : (
            <Button variant="secondary" size="sm" onClick={() => navigate({ to: '/login' })}>
              Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}