import { Field } from '../ui/Field'
import { Input } from '../ui/Input'
import { TextArea } from '../ui/TextArea'
import { ChecklistItemRow } from './ChecklistItemRow'
import { itemKey, titleCase } from '../../lib/checklist'
import type { ChecklistGroup } from '../../lib/checklist'
import type { CheckboxItem, ReportItem } from '../../../shared/types'

interface ChecklistSectionProps {
	group: ChecklistGroup
	answers: Record<string, boolean>
	onAnswer: (key: string, checked: boolean) => void
	texts: Record<string, string>
	onText: (key: string, value: string) => void
	notes: Record<string, string>
	onNote: (key: string, value: string) => void
}

export function ChecklistSection({
	group,
	answers,
	onAnswer,
	texts,
	onText,
	notes,
	onNote,
}: ChecklistSectionProps) {
	return (
		<section>
			<h2 className="rounded-t-md bg-brand-700 px-4 py-3 font-bold text-white">
				{group.title}
			</h2>
			<div className="rounded-b-md border border-t-0 border-line bg-white px-4">
				{group.items.map((item) => (
					<SectionItem
						key={itemKey(item)}
						item={item}
						answers={answers}
						onAnswer={onAnswer}
						texts={texts}
						onText={onText}
						notes={notes}
						onNote={onNote}
					/>
				))}
			</div>
		</section>
	)
}

interface SectionItemProps {
	item: ReportItem
	answers: Record<string, boolean>
	onAnswer: (key: string, checked: boolean) => void
	texts: Record<string, string>
	onText: (key: string, value: string) => void
	notes: Record<string, string>
	onNote: (key: string, value: string) => void
}

function SectionItem({ item, answers, onAnswer, texts, onText, notes, onNote }: SectionItemProps) {
	const key = itemKey(item)

	if (item.input_type === 'checkbox') {
		return (
			<ChecklistItemRow
				item={item as CheckboxItem}
				checked={answers[key]}
				onCheck={(checked) => onAnswer(key, checked)}
				note={notes[key] ?? ''}
				onNoteChange={(value) => onNote(key, value)}
			/>
		)
	}

	if (item.input_type === 'textarea') {
		return (
			<div className="border-b border-line py-4 last:border-b-0">
				<Field label={titleCase(item.name)} htmlFor={`field-${key}`}>
					<TextArea
						id={`field-${key}`}
						sizeClassName="min-h-24"
						value={texts[key] ?? ''}
						onChange={(e) => onText(key, e.target.value)}
					/>
				</Field>
			</div>
		)
	}

	if (item.input_type === 'date' || item.input_type === 'time') {
		// Native pickers: the browser hands back YYYY-MM-DD / HH:MM,
		// which is exactly what the API stores (and what the closing-time
		// maths reads). Derived fields (scheduled closing time) arrive
		// disabled from the template.
		return (
			<div className="border-b border-line py-4 last:border-b-0">
				<Field label={titleCase(item.name)} htmlFor={`field-${key}`}>
					<Input
						id={`field-${key}`}
						type={item.input_type}
						sizeClassName="h-12"
						disabled={item.disabled}
						value={texts[key] ?? ''}
						onChange={(e) => onText(key, e.target.value)}
					/>
					{item.hint ? <p className="mt-2 text-sm text-muted">{item.hint}</p> : null}
				</Field>
			</div>
		)
	}

	return (
		<div className="border-b border-line py-4 last:border-b-0">
			<Field label={titleCase(item.name)} htmlFor={`field-${key}`}>
				<Input
					id={`field-${key}`}
					sizeClassName="h-12"
					disabled={item.disabled}
					value={texts[key] ?? ''}
					onChange={(e) => onText(key, e.target.value)}
				/>
				{item.hint ? <p className="mt-2 text-sm text-muted">{item.hint}</p> : null}
			</Field>
		</div>
	)
}
