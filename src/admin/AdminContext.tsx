import { createContext, useContext } from 'react'

// isDemo = ล็อกอินด้วยบัญชีเดโม → ซ่อนปุ่มลบ
export const AdminCtx = createContext<{ isDemo: boolean }>({ isDemo: false })
export const useAdmin = () => useContext(AdminCtx)
