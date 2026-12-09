import { createRouter, createRootRoute, createRoute, Outlet, Link } from '@tanstack/react-router'
import { RootLayout } from '@/app/RootLayout'
import { HomePage } from '@/features/home/HomePage'
import { SearchPage } from '@/features/search/SearchPage'
import { LikedSongsPage } from '@/features/library/LikedSongsPage'
import { HistoryPage } from '@/features/library/HistoryPage'
import { PlaylistDetailPage } from '@/features/library/PlaylistDetailPage'
import { SettingsPage } from '@/features/settings/SettingsPage'

const rootRoute = createRootRoute({
  component: RootLayout,
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
})

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/search/$query?',
  component: SearchPage,
  validateSearch: (search) => ({
    q: search.q || '',
    page: Number(search.page) || 1,
  }),
})

const likedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/liked',
  component: LikedSongsPage,
})

const historyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/history',
  component: HistoryPage,
})

const playlistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/playlist/$playlistId',
  component: PlaylistDetailPage,
  validateSearch: (search) => ({
    tab: search.tab || 'tracks',
  }),
})

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsPage,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  searchRoute,
  likedRoute,
  historyRoute,
  playlistRoute,
  settingsRoute,
])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}