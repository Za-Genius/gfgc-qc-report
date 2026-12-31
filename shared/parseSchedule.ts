export type Segment = {
	id: string;
	title: string;
	start: string; // "08:55"
	end: string;
	plannedSeconds: number;
};

const TIME = String.raw`(\d{1,2})[:.](\d{2})\s*([ap])\.?m\.?`;
const TIME_LINE = new RegExp(`^${TIME}\\s*[-–—]\\s*${TIME}\\s*(?:\\([^)]*\\))?(.*)$`, 'i');

function toMinutes(h: string, m: string, ap: string) {
	return ((Number(h) % 12) + (ap.toLowerCase() === 'p' ? 12 : 0)) * 60 + Number(m);
}

const hhmm = (mins: number) =>
	`${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;

const clean = (s: string) => s.replace(/\*/g, '').replace(/\s*:\s*$/, '').trim();

export function parseSchedule(input: string) {
	const lines = input.split('\n').map((l) => l.trim()).filter(Boolean);
	const timeIdx = lines.flatMap((l, i) => (TIME_LINE.test(l) ? [i] : []));
	const segments: Segment[] = [];
	const errors: string[] = [];

	timeIdx.forEach((i, n) => {
		const m = lines[i].match(TIME_LINE)!;
		const start = toMinutes(m[1], m[2], m[3]);
		const end = toMinutes(m[4], m[5], m[6]);
		const title = clean(lines[i - 1] ?? '');


		if (!title) errors.push(`No title above "${lines[i]}"`);
		// if (end <= start) errors.push(`${title}: end time is not after start time`);

		segments.push({
			id: `seg-${n + 1}`,
			title,
			start: hhmm(start),
			end: hhmm(end),
			plannedSeconds: (end - start) * 60,
		});
	});

	return { segments, errors };
}
