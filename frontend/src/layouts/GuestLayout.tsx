import { Outlet, useParams, Navigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { fetchGuestByHash, fetchSettings } from '@/api/client'
import { BrandLoader } from '@/components/BrandLoader'
import { StatusPage } from '@/pages/StatusPage'

function isGuestNotFoundError(error: unknown): boolean {
  if (error instanceof AxiosError) {
    return error.response?.status === 404
  }
  return false
}

function isServerError(error: unknown): boolean {
  if (error instanceof AxiosError) {
    const status = error.response?.status
    return !status || status >= 500
  }
  return !!error
}

export function GuestLayout() {
  const { userHash } = useParams<{ userHash: string }>()
  const queryClient = useQueryClient()

  const { data: profile, isLoading, error, isError } = useQuery({
    queryKey: ['guest', userHash],
    queryFn: () => fetchGuestByHash(userHash!),
    enabled: !!userHash,
    retry: (failureCount, err) => {
      if (err instanceof AxiosError && err.response?.status === 404) return false
      return failureCount < 1
    },
  })

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
  })

  if (!userHash) {
    return <Navigate to="/" replace />
  }

  if (isLoading) {
    return <BrandLoader />
  }

  if (isError || error || !profile) {
    const variant =
      error && isGuestNotFoundError(error)
        ? 'guest-not-found'
        : error && isServerError(error)
          ? 'server-error'
          : 'guest-not-found'

    return (
      <StatusPage
        variant={variant}
        onRetry={() => {
          queryClient.invalidateQueries({ queryKey: ['guest', userHash] })
          queryClient.invalidateQueries({ queryKey: ['settings'] })
        }}
      />
    )
  }

  return (
    <Outlet
      context={{
        profile,
        settings,
        userHash,
      }}
    />
  )
}
