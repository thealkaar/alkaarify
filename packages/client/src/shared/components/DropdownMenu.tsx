import React from 'react'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent } from '@radix-ui/react-dropdown-menu'
import { clsx } from 'clsx'
import { Check, ChevronRight } from 'lucide-react'

interface MenuItem {
  label: string
  onClick: () => void
  disabled?: boolean
  shortcut?: string
  icon?: React.ReactNode
  variant?: 'default' | 'danger'
  subItems?: MenuItem[]
}

interface DropdownMenuProps {
  trigger: React.ReactNode
  items: MenuItem[]
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
}

export function AppDropdownMenu({ trigger, items, align = 'end', sideOffset = 4 }: DropdownMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        sideOffset={sideOffset}
        className="glass-dropdown rounded-2xl shadow-lg border border-pure-border dark:border-noir-700 p-1.5 min-w-[180px] animate-fade-in z-50"
        side="bottom"
      >
        {items.map((item, index) => (
          <React.Fragment key={index}>
            {item.subItems ? (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger asChild>
                  <DropdownMenuItem
                    className={clsx(
                      'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-noir-900 dark:text-pure-white',
                      'hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors',
                      item.disabled && 'opacity-50 pointer-events-none'
                    )}
                    disabled={item.disabled}
                    inset
                  >
                    {item.icon && <span className="w-4 h-4 flex-shrink-0">{item.icon}</span>}
                    {item.label}
                    <ChevronRight className="ml-auto w-3.5 h-3.5 text-neutral-400" />
                  </DropdownMenuItem>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="glass-dropdown rounded-2xl shadow-lg border border-pure-border dark:border-noir-700 p-1.5 min-w-[160px]">
                  {item.subItems.map((subItem, subIndex) => (
                    <DropdownMenuItem
                      key={subIndex}
                      onClick={subItem.onClick}
                      disabled={subItem.disabled}
                      className={clsx(
                        'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-noir-900 dark:text-pure-white',
                        'hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors',
                        subItem.disabled && 'opacity-50 pointer-events-none'
                      )}
                      inset
                    >
                      {subItem.icon && <span className="w-4 h-4 flex-shrink-0">{subItem.icon}</span>}
                      {subItem.label}
                      {subItem.shortcut && <span className="ml-auto text-xs text-neutral-400">{subItem.shortcut}</span>}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ) : (
              <DropdownMenuItem
                onClick={item.onClick}
                disabled={item.disabled}
                className={clsx(
                  'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors',
                  item.variant === 'danger'
                    ? 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30'
                    : 'text-noir-900 dark:text-pure-white hover:bg-neutral-100 dark:hover:bg-neutral-800',
                  item.disabled && 'opacity-50 pointer-events-none'
                )}
                inset
              >
                {item.icon && <span className="w-4 h-4 flex-shrink-0">{item.icon}</span>}
                {item.label}
                {item.shortcut && <span className="ml-auto text-xs text-neutral-400">{item.shortcut}</span>}
              </DropdownMenuItem>
            )}
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface SimpleDropdownItem {
  label: string
  onClick: () => void
  disabled?: boolean
  icon?: React.ReactNode
  variant?: 'default' | 'danger'
}

interface SimpleDropdownProps {
  trigger: React.ReactNode
  items: SimpleDropdownItem[]
  align?: 'start' | 'center' | 'end'
}

export function SimpleDropdown({ trigger, items, align = 'end' }: SimpleDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        sideOffset={4}
        className="glass-dropdown rounded-2xl shadow-lg border border-pure-border dark:border-noir-700 p-1.5 min-w-[160px] animate-fade-in z-50"
      >
        {items.map((item, index) => (
          <DropdownMenuItem
            key={index}
            onClick={item.onClick}
            disabled={item.disabled}
            className={clsx(
              'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors',
              item.variant === 'danger'
                ? 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30'
                : 'text-noir-900 dark:text-pure-white hover:bg-neutral-100 dark:hover:bg-neutral-800',
              item.disabled && 'opacity-50 pointer-events-none'
            )}
            inset
          >
            {item.icon && <span className="w-4 h-4 flex-shrink-0">{item.icon}</span>}
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}