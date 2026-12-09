import { useEffect, useCallback } from 'react'
import { DEFAULT_KEYBOARD_SHORTCUTS, type KeyboardShortcut } from '@alkaarify/core'

export { DEFAULT_KEYBOARD_SHORTCUTS }

interface ShortcutHandler {
  [action: string]: () => void
}

export function useKeyboardShortcuts(
  handlers: ShortcutHandler,
  shortcuts: KeyboardShortcut[] = DEFAULT_KEYBOARD_SHORTCUTS,
  enabled = true
) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return

    const target = event.target as HTMLElement
    const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable
    if (isInput && event.key !== 'Escape') return

    for (const shortcut of shortcuts) {
      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase()
      const ctrlMatch = !!shortcut.ctrl === event.ctrlKey
      const shiftMatch = !!shortcut.shift === event.shiftKey
      const altMatch = !!shortcut.alt === event.altKey
      const metaMatch = !!shortcut.meta === event.metaKey

      if (keyMatch && ctrlMatch && shiftMatch && altMatch && metaMatch) {
        event.preventDefault()
        const handler = handlers[shortcut.action]
        if (handler) handler()
        break
      }
    }
  }, [handlers, shortcuts, enabled])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return { shortcuts }
}

export function getShortcutDisplay(shortcut: KeyboardShortcut): string {
  const parts: string[] = []
  if (shortcut.ctrl) parts.push('Ctrl')
  if (shortcut.shift) parts.push('Shift')
  if (shortcut.alt) parts.push('Alt')
  if (shortcut.meta) parts.push('⌘')
  parts.push(shortcut.key.length === 1 ? shortcut.key.toUpperCase() : shortcut.key)
  return parts.join(' + ')
}