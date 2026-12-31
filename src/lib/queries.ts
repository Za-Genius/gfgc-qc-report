import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from './api'
import type {
	ApiEnvelope,
	ApiProgramme,
	ApiReport,
	CreateProgrammeInput,
	CreateReportInput,
	ReportGroup,
} from './apiTypes'
import { signIn } from './auth'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export const queryKeys = {
	programmes: ['programmes'] as const,
	/** Prefix key: invalidate this to refresh every report range. */
	reports: ['reports'] as const,
	reportRange: (from: string, to: string) => ['reports', 'range', from, to] as const,
}

/** GET /api/programme — the most recent programmes, newest first. */
export function useProgrammes() {
	return useQuery({
		queryKey: queryKeys.programmes,
		queryFn: async () =>
			(await apiFetch<ApiEnvelope<ApiProgramme[]>>('/programme')).data,
	})
}

/**
 * GET /api/report?from&to — reports grouped by programme, where the
 * range is the *programme's* date. Disabled until both bounds are
 * real dates (the dashboard always supplies them).
 */
export function useReportRange(from: string, to: string) {
	const enabled = ISO_DATE.test(from) && ISO_DATE.test(to)
	return useQuery({
		queryKey: queryKeys.reportRange(from, to),
		queryFn: async () =>
			(
				await apiFetch<ApiEnvelope<ReportGroup[]>>(
					`/report?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
				)
			).data,
		enabled,
	})
}

/** POST /api/auth — signs in and primes the session cache. */
export function useSignIn() {
	return useMutation({
		mutationFn: ({ email, password }: { email: string; password: string }) =>
			signIn(email, password),
	})
}

/** POST /api/programme — admin only. */
export function useCreateProgramme() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: async (input: CreateProgrammeInput) =>
			(
				await apiFetch<ApiEnvelope<ApiProgramme[]>>('/programme', {
					method: 'POST',
					body: JSON.stringify(input),
				})
			).data,
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: queryKeys.programmes })
			void queryClient.invalidateQueries({ queryKey: queryKeys.reports })
		},
	})
}

/** POST /api/report/:progId — one sub-unit report per programme. */
export function useCreateReport() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: async (input: CreateReportInput & { programmeId: number }) => {
			const { programmeId, ...body } = input
			return (
				await apiFetch<ApiEnvelope<ApiReport[]>>(`/report/${programmeId}`, {
					method: 'POST',
					body: JSON.stringify(body),
				})
			).data
		},
		onSuccess: () => {
			// Every cached range may now contain this report.
			void queryClient.invalidateQueries({ queryKey: queryKeys.reports })
		},
	})
}
