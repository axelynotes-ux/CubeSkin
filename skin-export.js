export function download(filename, href) {
  Object.assign(document.createElement('a'), { href, download: filename }).click();
}
export function downloadJSON(filename, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  download(filename, url);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
