import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/utils/api'
import { type User } from '@alkaarify/core'
import { SimpleDropdown } from '@/shared/components/DropdownMenu'
import { Button } from '@/shared/components/Button'
import { Input } from '@/shared/components/Input'
import { Modal } from '@/shared/components/Modal'
import { User as UserIcon, LogOut, Loader2, Mail, Lock, Key, Eye, EyeOff } from 'lucide-react'
import { clsx } from 'clsx'
import { useLocalStorage } from '@/shared/hooks'
import { useToast } from '@/shared/context/ToastContext'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (username: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  authModalOpen: boolean
  setAuthModalOpen: (open: boolean) => void
  authModalTab: 'login' | 'register' | 'forgot'
  setAuthModalTab: (tab: 'login' | 'register' | 'forgot') => void
}

interface RegisterData {
  username: string
  password: string
  securityQuestion: string
  securityAnswer: string
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { success: toastSuccess, error: toastError, info: toastInfo } = useToast()
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register' | 'forgot'>('login')
  const [accessToken, setAccessToken] = useLocalStorage<string | null>('ak_access_token', null)

  const { data: user, isLoading, refetch } = useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      if (!accessToken) return null
      const res = await api.get('/auth/me')
      return res.data.user
    },
    enabled: !!accessToken,
    retry: false,
  })

  const loginMutation = useMutation({
    mutationFn: async (data: { username: string; password: string }) => {
      const res = await api.post('/auth/login', data)
      return res.data
    },
      onSuccess: (data) => {
        setAccessToken(data.access_token)
        queryClient.setQueryData(['user'], data.user)
        toastSuccess(`Welcome back, ${data.user.username}!`)
        setAuthModalOpen(false)
      },
      onError: (error: any) => {
        toastError(error.response?.data?.error || 'Login failed')
      },
  })

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterData) => {
      const res = await api.post('/auth/register', data)
      return res.data
    },
    onSuccess: (data) => {
      setAccessToken(data.access_token)
      queryClient.setQueryData(['user'], data.user)
      toastSuccess(`Account created! Welcome to Alkaarify, ${data.user.username}`)
      setAuthModalOpen(false)
    },
    onError: (error: any) => {
      toastError(error.response?.data?.error || 'Registration failed')
    },
  })

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await api.post('/auth/logout')
    },
    onSuccess: () => {
      setAccessToken(null)
      queryClient.setQueryData(['user'], null)
      queryClient.clear()
      toastInfo('You have been logged out.')
    },
    onError: () => {
      setAccessToken(null)
      queryClient.setQueryData(['user'], null)
      queryClient.clear()
    },
  })

  const login = useCallback(async (username: string, password: string) => {
    await loginMutation.mutateAsync({ username, password })
  }, [loginMutation])

  const register = useCallback(async (data: RegisterData) => {
    await registerMutation.mutateAsync(data)
  }, [registerMutation])

  const logout = useCallback(async () => {
    await logoutMutation.mutateAsync()
  }, [logoutMutation])

  const refreshUser = useCallback(async () => {
    await refetch()
  }, [refetch])

  return (
    <AuthContext.Provider
      value={{
        user: user || null,
        loading: isLoading,
        login,
        register,
        logout,
        refreshUser,
        authModalOpen,
        setAuthModalOpen,
        authModalTab,
        setAuthModalTab,
      }}
    >
      {children}
      <AuthModal />
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}

function AuthModal() {
  const { authModalOpen, setAuthModalOpen, authModalTab, setAuthModalTab, login, register } = useAuth()
  const [showPassword, setShowPassword] = useState(false)

  const [loginForm, setLoginForm] = useState({ username: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    username: '',
    password: '',
    securityQuestion: 'What is your favorite color?',
    securityAnswer: '',
  })
  const [forgotForm, setForgotForm] = useState({ username: '', securityAnswer: '', newPassword: '' })
  const [forgotStep, setForgotStep] = useState<'question' | 'reset'>('question')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    await login(loginForm.username, loginForm.password)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    await register(registerForm)
  }

  const handleForgotQuestion = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.get('/auth/forgot-password/question', { params: { username: forgotForm.username } })
      setForgotStep('reset')
      toastSuccess('Security question verified')
    } catch (error: any) {
      toastError(error.response?.data?.error || 'Failed to verify')
    }
  }

  const handleForgotReset = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/auth/forgot-password/reset', forgotForm)
      toastSuccess('Password reset successful!')
      setAuthModalTab('login')
      setForgotStep('question')
      setForgotForm({ username: '', securityAnswer: '', newPassword: '' })
    } catch (error: any) {
      toastError(error.response?.data?.error || 'Failed to reset password')
    }
  }

  if (!authModalOpen) return null

  return (
    <Modal
      open={authModalOpen}
      onOpenChange={setAuthModalOpen}
      title={authModalTab === 'login' ? 'Welcome Back' : authModalTab === 'register' ? 'Create Account' : 'Reset Password'}
      size="md"
      showClose
    >
      <div className="space-y-4 w-full max-w-md">
        <div className="flex gap-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl p-1">
          {(['login', 'register'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setAuthModalTab(tab)}
              className={clsx(
                'flex-1 py-2 px-4 rounded-lg text-sm font-semibold transition-colors',
                authModalTab === tab
                  ? 'bg-white dark:bg-noir-900 text-crimson-600 dark:text-crimson-400 shadow-sm'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-noir-900 dark:hover:text-pure-white'
              )}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {authModalTab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Username"
              value={loginForm.username}
              onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
              placeholder="Enter your username"
              required
              autoComplete="username"
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[38px] text-neutral-400 hover:text-noir-900 dark:hover:text-pure-white"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <Button type="submit" fullWidth loading={loginMutation.isPending}>
              {loginMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
            </Button>
            <button
              type="button"
              onClick={() => { setAuthModalTab('forgot'); setForgotStep('question'); }}
              className="text-sm text-crimson-600 dark:text-crimson-400 hover:underline"
            >
              Forgot password?
            </button>
          </form>
        )}

        {authModalTab === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <Input
              label="Username"
              value={registerForm.username}
              onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
              placeholder="Choose a username"
              required
              autoComplete="username"
              helperText="3-30 characters, letters, numbers, _, -"
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={registerForm.password}
                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                placeholder="Create a password"
                required
                autoComplete="new-password"
                helperText="At least 8 characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[38px] text-neutral-400 hover:text-noir-900 dark:hover:text-pure-white"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <Input
              label="Security Question"
              value={registerForm.securityQuestion}
              onChange={(e) => setRegisterForm({ ...registerForm, securityQuestion: e.target.value })}
              placeholder="e.g., What is your favorite color?"
              required
            />
            <Input
              label="Security Answer"
              value={registerForm.securityAnswer}
              onChange={(e) => setRegisterForm({ ...registerForm, securityAnswer: e.target.value })}
              placeholder="Your answer"
              required
              autoComplete="off"
            />
            <Button type="submit" fullWidth loading={registerMutation.isPending}>
              {registerMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Account'}
            </Button>
          </form>
        )}

        {authModalTab === 'forgot' && forgotStep === 'question' && (
          <form onSubmit={handleForgotQuestion} className="space-y-4">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Enter your username to receive your security question.
            </p>
            <Input
              label="Username"
              value={forgotForm.username}
              onChange={(e) => setForgotForm({ ...forgotForm, username: e.target.value })}
              placeholder="Enter your username"
              required
              autoComplete="username"
            />
            <Button type="submit" fullWidth>Continue</Button>
          </form>
        )}

        {authModalTab === 'forgot' && forgotStep === 'reset' && (
          <form onSubmit={handleForgotReset} className="space-y-4">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Answer your security question and set a new password.
            </p>
            <Input
              label="Security Answer"
              value={forgotForm.securityAnswer}
              onChange={(e) => setForgotForm({ ...forgotForm, securityAnswer: e.target.value })}
              placeholder="Your answer"
              required
              autoComplete="off"
            />
            <div className="relative">
              <Input
                label="New Password"
                type={showPassword ? 'text' : 'password'}
                value={forgotForm.newPassword}
                onChange={(e) => setForgotForm({ ...forgotForm, newPassword: e.target.value })}
                placeholder="Enter new password"
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[38px] text-neutral-400 hover:text-noir-900 dark:hover:text-pure-white"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <Button type="submit" fullWidth>Reset Password</Button>
            <button
              type="button"
              onClick={() => { setForgotStep('question'); setForgotForm({ username: '', securityAnswer: '', newPassword: '' }); }}
              className="text-sm text-neutral-500 dark:text-neutral-400 hover:underline"
            >
              Back
            </button>
          </form>
        )}
      </div>
    </Modal>
  )
}
