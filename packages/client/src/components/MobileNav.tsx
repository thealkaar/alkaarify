import { Link, useLocation } from '@tanstack/react-router'
import { clsx } from 'clsx'
import { Home, Heart, History, Settings, Library } from 'lucide-react'

interface MobileNavProps {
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

export function MobileNav({ navigation, activePath }: MobileNavProps) {
  const location = useLocation()

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-pure-white/95 dark:bg-noir-900/95 backdrop-blur-2xl border-t border-pure-border dark:border-noir-700">
      <div className="grid grid-cols-4">
        {navigation.map((item) => {
          const Icon = iconMap[item.icon as keyof typeof iconMap] || Home
          const isActive = activePath === item.href || (item.href !== '/' && activePath.startsWith(item.href))
          return (
            <Link
              key={item.href}
              to={item.href}
              className={clsx(
                'flex flex-col items-center gap-1 px-2 py-3 text-xs font-medium transition-colors',
                isActive
                  ? 'text-crimson-800 dark:text-crimson-300'
                  : 'text-neutral-500 dark:text-neutral-400'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="w-6 h-6" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}