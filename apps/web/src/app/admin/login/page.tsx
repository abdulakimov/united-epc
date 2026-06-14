import { Suspense } from 'react'
import { LoginForm } from './login-form'

// useSearchParams() requires a Suspense boundary for static prerender (Next 16).
export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  )
}
