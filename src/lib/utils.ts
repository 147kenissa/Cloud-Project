import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDistanceToNow(date: number): string {
  const diff = Date.now() - date;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  const diffInDays = Math.floor(diff / day);
  const diffInHours = Math.floor((diff % day) / hour);
  const diffInMinutes = Math.floor((diff % hour) / minute);

  if (diffInDays > 0) return `${diffInDays}d ago`;
  if (diffInHours > 0) return `${diffInHours}h ago`;
  if (diffInMinutes > 0) return `${diffInMinutes}m ago`;
  return 'Just now';
}

export function stripHtml(html: string): string {
  if (!html) return '';
  const tmp = document.createElement('DIV');
  tmp.innerHTML = html;
  const text = tmp.textContent || tmp.innerText || '';
  return text.replace(/\s+/g, ' ').trim();
}

export function exportToJSON(notes: any[]) {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes, null, 2));
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute("href", dataStr);
  downloadAnchorNode.setAttribute("download", `cloud_notes_export_${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(downloadAnchorNode);
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
}

export function exportToMarkdown(notes: any[]) {
  let md = `# Cloud Notes Export\n\n`;
  notes.forEach(note => {
    md += `## ${note.title || 'Untitled'}\n\n`;
    md += `*Created: ${new Date(note.createdAt).toLocaleString()}*\n\n`;
    md += `${stripHtml(note.content)}\n\n`;
    md += `---\n\n`;
  });
  
  const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(md);
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute("href", dataStr);
  downloadAnchorNode.setAttribute("download", `cloud_notes_export_${new Date().toISOString().split('T')[0]}.md`);
  document.body.appendChild(downloadAnchorNode);
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
}

export async function importFromJSON(file: File): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        resolve(Array.isArray(json) ? json : [json]);
      } catch (err) {
        reject(new Error('Invalid JSON format'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

export async function importFromMarkdown(file: File): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        // Basic split by markdown heading level 2 for note titles
        const sections = content.split('\n## ').filter(Boolean);
        const notes = sections.map(section => {
          const lines = section.split('\n');
          const title = lines[0].trim();
          const noteContent = lines.slice(1).join('\n').replace(/---/g, '').trim();
          return {
            title,
            content: `<p>${noteContent.replace(/\n\n/g, '</p><p>')}</p>`,
            favorite: false,
            pinned: false,
            archived: false,
            trash: false
          };
        });
        resolve(notes);
      } catch (err) {
        reject(new Error('Failed to parse Markdown'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
