import { Notice, Plugin, TFile } from "obsidian";

/**
 * Matches any YYYY-MM-DD anchored on word boundaries.
 * Anchors prevent matching inside longer date-like strings.
 */
const DATE_PATTERN = /\b(\d{4}-\d{2}-\d{2})\b/g;

/**
 * Matches a line that starts an incomplete task:
 *   - [ ] ...
 *   * [ ] ...
 *   + [ ] ...
 * With any leading whitespace. The checkbox must be empty.
 */
const INCOMPLETE_TASK_PATTERN = /^\s*[-*+]\s+\[\s\]/;

export default class UpdateOverdueTasksPlugin extends Plugin {
	async onload() {
		this.addCommand({
			id: "update-task-dates",
			name: "Move Overdue Tasks to Today",
			callback: () => this.updateAllTaskDates(),
		});
	}

	private todayIso(): string {
		const now = new Date();
		const y = now.getFullYear();
		const m = String(now.getMonth() + 1).padStart(2, "0");
		const d = String(now.getDate()).padStart(2, "0");
		return `${y}-${m}-${d}`;
	}

	private async updateAllTaskDates(): Promise<void> {
		const today = this.todayIso();
		const files = this.app.vault.getMarkdownFiles();

		let updatedFiles = 0;
		let totalDatesShifted = 0;

		for (const file of files) {
			const result = await this.updateFile(file, today);
			if (result.changed) {
				updatedFiles++;
				totalDatesShifted += result.datesShifted;
			}
		}

		new Notice(
			`Moved ${totalDatesShifted} overdue date${totalDatesShifted === 1 ? "" : "s"} ` +
				`across ${updatedFiles} file${updatedFiles === 1 ? "" : "s"}.`,
		);
	}

	/**
	 * Uses vault.process for atomic read-modify-write.
	 * Safer than read + modify against concurrent edits / sync.
	 */
	private async updateFile(
		file: TFile,
		today: string,
	): Promise<{ changed: boolean; datesShifted: number }> {
		let datesShifted = 0;

		await this.app.vault.process(file, (content) => {
			// Fast skip: if file has no YYYY-MM-DD at all, leave untouched.
			if (!DATE_PATTERN.test(content)) return content;
			// test() advances lastIndex on /g regexes; reset for reuse below.
			DATE_PATTERN.lastIndex = 0;

			const lines = content.split("\n");
			let fileChanged = false;

			for (let i = 0; i < lines.length; i++) {
				const line = lines[i];
				if (!INCOMPLETE_TASK_PATTERN.test(line)) continue;

				const updatedLine = line.replace(DATE_PATTERN, (date) => {
					if (date < today) {
						datesShifted++;
						fileChanged = true;
						return today;
					}
					return date;
				});

				if (updatedLine !== line) lines[i] = updatedLine;
			}

			return fileChanged ? lines.join("\n") : content;
		});

		return { changed: datesShifted > 0, datesShifted };
	}
}
