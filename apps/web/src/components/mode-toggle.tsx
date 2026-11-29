import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Menu, MenuItem, MenuPopup, MenuTrigger } from '@/components/ui/menu'

export function ModeToggle() {
  const { resolvedTheme, setTheme, theme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <Button className="size-8" disabled size="icon" type="button" variant="ghost" />
  }

  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            aria-label="Toggle color theme"
            className="size-8"
            size="icon"
            type="button"
            variant="ghost"
          />
        }
      >
        {resolvedTheme === 'dark' ? (
          <MoonIcon className="size-4" />
        ) : (
          <SunIcon className="size-4" />
        )}
      </MenuTrigger>
      <MenuPopup align="end" className="min-w-36">
        <MenuItem
          className="gap-2"
          data-checked={theme === 'light'}
          onClick={() => setTheme('light')}
        >
          <SunIcon className="size-4" />
          Light
        </MenuItem>
        <MenuItem
          className="gap-2"
          data-checked={theme === 'dark'}
          onClick={() => setTheme('dark')}
        >
          <MoonIcon className="size-4" />
          Dark
        </MenuItem>
        <MenuItem
          className="gap-2"
          data-checked={theme === 'system'}
          onClick={() => setTheme('system')}
        >
          <MonitorIcon className="size-4" />
          System
        </MenuItem>
      </MenuPopup>
    </Menu>
  )
}
