export const SUB_UNITS = [
	'general', 'facility_inspection_and_sanitation', 'media', 'technical', 'choir',
	'protocol', 'ushers', 'security', 'welfare', 'children_ministry', 'time_compliance',
] as const;


export type SubUnit = (typeof SUB_UNITS)[number];

type BaseItem = {
	/**
	 * Which checklist the item belongs to. Present in the form template;
	 * the worker's schema strips it on the way in, so it is optional here.
	 */
	sub_unit?: SubUnit;
	section: string;
	name: string;
};

export type CheckboxItem = BaseItem & {
	input_type: "checkbox";
	standard: string;
	value: {
		checked: boolean | null;
		grade: "" | "excellent" | "good" | "bad";
		remarks: string;
		recommendations: string;
		commendations: string;
		strength: string;
		A_O_I: string;
	};
};

export type FieldItem = BaseItem & {
	input_type: "input" | "textarea" | "dropdown" | "date" | "time";
	value: string | number;
	/** UI-only: greyed out and not editable (derived/computed fields). */
	disabled?: boolean;
	/** UI-only: small helper line under the control (a segment's planned time). */
	hint?: string;
};

export type ReportItem = CheckboxItem | FieldItem;
