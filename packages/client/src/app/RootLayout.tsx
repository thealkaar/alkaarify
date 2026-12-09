import { Outlet, Link, useLocation } from '@tanstack/react-router'
import { Sidebar } from '@/components/Sidebar'
import { TopNav } from '@/components/TopNav'
import { MobileNav } from '@/components/MobileNav'
import { PlayerBar } from '@/components/PlayerBar'
import { QueueDrawer } from '@/components/QueueDrawer'
import { AmbientBackdrop } from '@/components/AmbientBackdrop'

import { AuthProvider } from '@/features/auth/AuthProvider'
import { PlayerProvider } from '@/features/player/PlayerProvider'
import { LikesProvider } from '@/features/library/LikesProvider'
import { PlaylistsProvider } from '@/features/library/PlaylistsProvider'
import { SettingsProvider } from '@/features/settings/SettingsProvider'
import { Toaster } from '@/shared/components/Toaster'

const navigation = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/liked', label: 'Liked', icon: 'heart' },
  { href: '/history', label: 'History', icon: 'history' },
  { href: '/settings', label: 'Settings', icon: 'settings' },
]

export function RootLayout() {
  const location = useLocation()
  const isMobile = location.pathname.startsWith('/playlist') ? false : window.innerWidth < 768

  return (
    <SettingsProvider>
    <AuthProvider>
      <PlayerProvider>
        <LikesProvider>
          <PlaylistsProvider>
            <div className="flex h-screen w-screen overflow-hidden bg-pure-white dark:bg-noir-900 text-noir-900 dark:text-pure-white relative">
              <AmbientBackdrop />

              <Sidebar
                navigation={navigation}
                activePath={location.pathname}
              />

              <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
                <TopNav />

                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                  <Outlet />
                </main>

                <MobileNav navigation={navigation} activePath={location.pathname} />

                <PlayerBar />
                <QueueDrawer />
              </div>

              <Toaster />
            </div>
          </PlaylistsProvider>
        </LikesProvider>
      </PlayerProvider>
    </AuthProvider>
    </SettingsProvider>
  )
}