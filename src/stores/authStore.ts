import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Demo-only gate for the dashboard. This is NOT authentication: the credentials
 * are printed in the login screen and documented in the README. Real auth
 * arrives with the backend.
 */
export const DEMO_CREDENTIALS = { email: 'admin@arkan.store', password: 'arkan1234' }

interface AuthState {
  user: { email: string; name: string } | null
  login: (email: string, password: string) => boolean
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (email, password) => {
        if (email.trim().toLowerCase() === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password) {
          set({ user: { email: DEMO_CREDENTIALS.email, name: 'صاحب المتجر' } })
          return true
        }
        return false
      },
      logout: () => set({ user: null }),
    }),
    { name: 'arkan-dashboard-auth', version: 1 },
  ),
)
