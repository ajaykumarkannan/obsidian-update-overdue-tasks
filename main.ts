import { App, Plugin, TFile, Notice } from 'obsidian';

export default class TaskDateUpdaterPlugin extends Plugin {
  async onload() {
    this.addCommand({
      id: 'update-task-dates',
      name: 'Move Overdue Tasks to Today',
      callback: () => this.updateTaskDates(),
    });
  }

  async updateTaskDates() {
    const files = this.app.vault.getMarkdownFiles();
    let updatedFilesCount = 0;

    for (const file of files) {
      const wasUpdated = await this.updateFileTaskDates(file);
      if (wasUpdated) {
        updatedFilesCount++;
      }
    }

    // Show the completion message with the number of updated files
    new Notice(`Task date update complete: ${updatedFilesCount} file${updatedFilesCount !== 1 ? 's' : ''} updated`);
  }

  async updateFileTaskDates(file: TFile): Promise<boolean> {
    const content = await this.app.vault.read(file);
    const lines = content.split('\n');
    const today = new Date().toISOString().split('T')[0];
    const datePattern = /\d{4}-\d{2}-\d{2}/g;
    const taskPattern = /^\s*[-*]\s*\[\s*\]/;

    let updatedLines = lines.map(line => {
      if (taskPattern.test(line)) {
        const dates = line.match(datePattern);
        if (dates) {
          for (const oldDate of dates) {
            if (oldDate < today) {
              line = line.replace(oldDate, today);
            }
          }
        }
      }
      return line;
    });

    const updatedContent = updatedLines.join('\n');
    if (content !== updatedContent) {
      await this.app.vault.modify(file, updatedContent);
      console.log(`Updated tasks in ${file.path}`);
      return true;
    } else {
      console.log(`No changes needed in ${file.path}`);
      return false;
    }
  }
}
