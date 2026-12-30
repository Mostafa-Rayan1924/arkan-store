import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LockKeyhole } from 'lucide-react'
import { DEMO_CREDENTIALS, useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function LoginPage() {
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const [email, setEmail] = useState(DEMO_CREDENTIALS.email)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  useDocumentTitle('تسجيل الدخول | لوحة تحكم أركان')

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (login(email, password)) {
      navigate('/dashboard')
    } else {
      setError('بيانات الدخول غير صحيحة')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream dark:bg-surface-2 px-4 py-10">
      <div className="w-full max-w-md rounded-[2rem] border border-line bg-surface p-7 shadow-soft">
        <div className="mb-6 text-center">
          <img src="/logo-mark.png" alt="أركان" className="mx-auto h-16 w-16 rounded-xl object-contain" />
          <h1 className="mt-3 text-xl font-bold text-fg">لوحة تحكم أركان</h1>
          <p className="mt-1 text-xs text-fg-soft">دخول تجريبي للمرحلة الحالية (بدون مصادقة حقيقية)</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Field label="البريد الإلكتروني" required>
            <Input value={email} onChange={(event) => setEmail(event.target.value)} inputMode="email" />
          </Field>
          <Field label="كلمة المرور" required>
            <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </Field>
          {error ? <p className="rounded-xl bg-danger-soft px-3 py-2 text-xs text-danger">{error}</p> : null}
          <Button type="submit" size="lg" className="w-full gap-2">
            <LockKeyhole className="h-4 w-4" /> تسجيل الدخول
          </Button>
        </form>
        <div className="mt-5 rounded-2xl bg-cream dark:bg-surface-2 p-3 text-[0.7rem] leading-6 text-fg-muted">
          <p className="font-semibold text-fg">بيانات الدخول التجريبية</p>
          <div data-latin-digits>
          <p className="num">البريد: {DEMO_CREDENTIALS.email}</p>
          <p className="num">كلمة المرور: {DEMO_CREDENTIALS.password}</p>
          </div>
        </div>
        <Link to="/" className="mt-4 block text-center text-xs text-green-700 hover:underline">
          الرجوع للمتجر
        </Link>
      </div>
    </div>
  )
}
