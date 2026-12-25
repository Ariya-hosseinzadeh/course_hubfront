import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { KEYS, hashPassword, newId, newSalt, readList, readValue, writeList, writeValue } from '../utils/storage'

// مدیریت ثبت‌نام، ورود و خروج کاربر. اطلاعات کاربران در LocalStorage است.
const AuthContext = createContext(null)

function loadCurrentUser() {
  const session = readValue(KEYS.session)
  if (!session?.userId) return null
  return readList(KEYS.users).find((u) => u.id === session.userId) ?? null
}

// اطلاعات حساس (hash و salt رمز) هیچ‌وقت به کامپوننت‌ها داده نمی‌شود.
function publicUser(user) {
  if (!user) return null
  const { passwordHash: _h, salt: _s, ...rest } = user
  return rest
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => publicUser(loadCurrentUser()))

  const signup = useCallback(async (email, password) => {
    const normalized = email.trim().toLowerCase()
    const users = readList(KEYS.users)
    if (users.some((u) => u.email === normalized)) {
      return { ok: false, error: 'با این ایمیل قبلاً ثبت‌نام شده است. وارد شوید.' }
    }
    const salt = newSalt()
    const newUser = {
      id: newId('user'),
      email: normalized,
      salt,
      passwordHash: await hashPassword(password, salt),
      name: '',
      phone: '',
      createdAt: new Date().toISOString(),
    }
    writeList(KEYS.users, [...users, newUser])
    writeValue(KEYS.session, { userId: newUser.id })
    setUser(publicUser(newUser))
    return { ok: true }
  }, [])

  const login = useCallback(async (email, password) => {
    const normalized = email.trim().toLowerCase()
    const found = readList(KEYS.users).find((u) => u.email === normalized)
    // پیام خطا عمداً یکسان است تا معلوم نشود کدام بخش اشتباه بوده.
    if (!found || (await hashPassword(password, found.salt)) !== found.passwordHash) {
      return { ok: false, error: 'ایمیل یا رمز عبور اشتباه است.' }
    }
    writeValue(KEYS.session, { userId: found.id })
    setUser(publicUser(found))
    return { ok: true }
  }, [])

  const logout = useCallback(() => {
    writeValue(KEYS.session, null)
    setUser(null)
  }, [])

  const updateProfile = useCallback(
    (changes) => {
      if (!user) return
      const users = readList(KEYS.users).map((u) => (u.id === user.id ? { ...u, ...changes } : u))
      writeList(KEYS.users, users)
      setUser(publicUser(users.find((u) => u.id === user.id)))
    },
    [user],
  )

  const value = useMemo(() => ({ user, signup, login, logout, updateProfile }), [user, signup, login, logout, updateProfile])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

// نام نمایشی کاربر: نام ثبت‌شده، یا بخش اول ایمیل
export function displayName(user) {
  return user?.name || user?.email?.split('@')[0] || ''
}
