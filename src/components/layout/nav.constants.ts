export interface NavItem {
  to: '/' | '/leaderboard'
  label: string
  /** Inline icon path (24×24 viewBox), stroked. */
  iconPath: string
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    to: '/',
    label: 'Play',
    iconPath: 'M8 5v14l11-7z',
  },
  {
    to: '/leaderboard',
    label: 'Leaderboard',
    iconPath: 'M4 21h16M7 21v-6M12 21V8M17 21v-9',
  },
]
