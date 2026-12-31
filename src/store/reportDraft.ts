import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { PRE_FILLED_KEYS } from '../lib/checklist'

/**
 * The in-progress "Submit a report" form, kept in Redux so a refresh, a
 * crashed tab or an accidental back-navigation doesn't lose what the
 * member typed.
 *
 * Deliberately *not* in here: the selected sub-unit (the URL owns it, so
 * a shared link and the back button open the same checklist) and anything
 * server-side — programmes and the session stay in TanStack Query.
 */
export interface ReportDraft {
	/** id of the programme being reported against, as a string */
	programmeId: string
	/** itemKey → met/not met */
	answers: Record<string, boolean>
	/** itemKey → free-text answer */
	texts: Record<string, string>
	/** itemKey → notes typed behind "Add notes" */
	notes: Record<string, string>
	/** when the draft was last written — for debugging stale drafts */
	updatedAt: string
}

const EMPTY_DRAFT: ReportDraft = {
	programmeId: '',
	answers: {},
	texts: {},
	notes: {},
	updatedAt: '',
}

const reportDraftSlice = createSlice({
	name: 'reportDraft',
	initialState: EMPTY_DRAFT,
	reducers: {
		/** Formik hands over its current values; they become the draft. */
		saveDraft(_state, action: PayloadAction<Omit<ReportDraft, 'updatedAt'>>) {
			// The four seeded general fields are derived from the selected
			// programme and today's date — never persisted, so a restored
			// draft can't freeze yesterday's seeds. They are re-seeded on
			// mount; only what the member actually typed is kept.
			const texts = Object.fromEntries(
				Object.entries(action.payload.texts).filter(([key]) => !PRE_FILLED_KEYS.has(key)),
			)
			return { ...action.payload, texts, updatedAt: new Date().toISOString() }
		},
		/** Called once the report is safely on the server. */
		clearDraft: () => EMPTY_DRAFT,
	},
})

export const { saveDraft, clearDraft } = reportDraftSlice.actions
export default reportDraftSlice.reducer
