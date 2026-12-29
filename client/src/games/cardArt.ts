/** Range les dessins d'un dossier par nom de fichier, sans chemin ni extension. */
export function artByName(files: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace('.svg', ''), url]));
}
