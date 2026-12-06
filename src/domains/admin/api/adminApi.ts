import { useMutation, useQuery } from '@tanstack/react-query'
import { useAuth } from 'hooks/useAuth'   // ← با مسیر import در AdminPage قدیمی‌ات یکی کن

// همه‌ی کوئری‌های ادمین با این پیشوند کلید می‌خورند تا با یک invalidate همه تازه شوند
export const ADMIN_QUERY_PREFIX = 'admin-get'

export function useAdminGet<ResponseType>(path: string, options: { refetchIntervalMs?: number; enabled?: boolean } = {}) {
  const Auth = useAuth()
  return useQuery<any, any, ResponseType>({
    queryKey: [ADMIN_QUERY_PREFIX, path],
    queryFn: () => Auth?.getRequest({ queryKey: path } as any),
    select: (res: any) => res?.data ?? res,   // سرور بدنه را بدون پوشش data می‌فرستد
    refetchInterval: options.refetchIntervalMs,
    enabled: options.enabled ?? true,
  } as any)
}

export function useAdminMutation() {
  const Auth = useAuth()
  return useMutation({ mutationFn: Auth?.serverCall } as any)
}