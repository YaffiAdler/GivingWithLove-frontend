/** Saves text as a file through the browser's download, without a server round trip. */
export function downloadTextFile(content: string, fileName: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Released on the next task: some browsers read the URL only after click() has returned.
  setTimeout(() => URL.revokeObjectURL(url));
}
