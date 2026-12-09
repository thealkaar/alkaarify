import { Link, useLocation } from '@tanstack/react-router'
import { clsx } from 'clsx'
import { Home, Heart, History, Settings, Plus, Library, ChevronRight } from 'lucide-react'
import { usePlaylists } from '@/features/library/PlaylistsProvider'

interface SidebarProps {
  navigation: Array<{ href: string; label: string; icon: string }>
  activePath: string
}

const iconMap = {
  home: Home,
  heart: Heart,
  history: History,
  settings: Settings,
  library: Library,
}

export function Sidebar({ navigation, activePath }: SidebarProps) {
  const { playlists, openCreateModal } = usePlaylists()
  const location = useLocation()

  return (
    <aside className="hidden lg:flex lg:flex-col w-64 h-full bg-pure-white/80 dark:bg-noir-900/80 backdrop-blur-2xl border-r border-pure-border dark:border-noir-700 flex-shrink-0 z-20">
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-pure-border dark:border-noir-700">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-crimson-800 to-crimson-900 flex items-center justify-center">
              <span className="text-white font-black text-lg">A</span>
            </div>
            <span className="font-display font-black text-xl text-noir-900 dark:text-pure-white">Alkaarify</span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navigation.map((item) => {
            const Icon = iconMap[item.icon as keyof typeof iconMap] || Home
            const isActive = activePath === item.href || (item.href !== '/' && activePath.startsWith(item.href))
            return (
              <Link
                key={item.href}
                to={item.href}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                  isActive
                    ? 'bg-crimson-50 dark:bg-crimson-950/30 text-crimson-800 dark:text-crimson-300 font-semibold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-noir-900 dark:hover:text-pure-white'
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}

          <div className="pt-4 mt-4 border-t border-pure-border dark:border-noir-700">
            <p className="px-3 py-1.5 text-xs font-bold font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Playlists
            </p>
            <button
              onClick={openCreateModal}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-noir-900 dark:hover:text-pure-white transition-all"
            >
              <Plus className="w-5 h-5" />
              <span>Create Playlist</span>
            </button>

            {playlists.length > 0 && (
              <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                {playlists.slice(0, 10).map((playlist) => (
                  <Link
                    key={playlist.id}
                    to={`/playlist/${playlist.id}`}
                    className={clsx(
                      'flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all truncate',
                      activePath === `/playlist/${playlist.id}`
                        ? 'bg-crimson-50 dark:bg-crimson-950/30 text-crimson-800 dark:text-crimson-300 font-semibold'
                        : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-noir-900 dark:hover:text-pure-white'
                    )}
                  >
                    <Library className="w-5 h-5 flex-shrink-0" />
                    <span className="truncate">{playlist.name}</span>
                    <span className="ml-auto text-xs font-mono text-neutral-400">{playlist.songCount}</span>
                  </Link>
                ))}
                {playlists.length > 10 && (
                  <Link
                    to="/library"
                    className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-noir-900 dark:hover:text-pure-white transition-all"
                  >
                    <ChevronRight className="w-5 h-5" />
                    <span>View all playlists</span>
                  </Link>
                )}
              </div>
            )}
          </div>
        </nav>

        <div className="p-4 border-t border-pure-border dark:border-noir-700">
          <p className="text-xs text-neutral-500 dark:text-neutral-400 text-center">
            Alkaarify v2.0.0
          </p>
        </div>
      </div>
    </aside>
  )
}