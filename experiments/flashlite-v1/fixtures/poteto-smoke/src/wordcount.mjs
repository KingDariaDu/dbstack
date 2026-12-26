export function countWords(text) {
  if (text.length === 0) return 0;
  return text.trim().split(" ").length;
}
