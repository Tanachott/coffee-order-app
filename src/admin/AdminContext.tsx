import { createContext, useContext } from 'react'

export type Role = 'owner' | 'staff'
// role = owner (เจ้าของร้าน) / staff (พนักงาน), isDemo = บัญชีเดโม → ซ่อนปุ่มลบ
export const AdminCtx = createContext<{ isDemo: boolean; role: Role }>({ isDemo: false, role: 'staff' })
export const useAdmin = () => {
  const v = useContext(AdminCtx)
  return { ...v, isOwner: v.role === 'owner' }
}
