export const SUB_UNITS = [
	'general', 'facility_inspection_and_sanitation', 'media', 'technical', 'choir',
	'protocol', 'ushers', 'security', 'welfare', 'children_ministry', 'time_compliance',
] as const;


export type SubUnit = (typeof SUB_UNITS)[number];

type BaseItem = {
	sub_unit: SubUnit;
	section: string;
	name: string;
};

export type CheckboxItem = BaseItem & {
	input_type: "checkbox";
	standard: string;
	value: {
		checked: boolean | null;
		grade: "" | "Excellent" | "good" | "bad";
		remarks: string;
		recommendations: string;
		commendations: string;
		strength: string;
		A_O_I: string;
	};
};

export type FieldItem = BaseItem & {
	input_type: "input" | "textarea" | "dropdown";
	value: string | number;
};

export type ReportItem = CheckboxItem | FieldItem;
