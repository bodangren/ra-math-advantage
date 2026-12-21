export function lessonName({ slug, title }: { slug: string; title: string }) {
  return slug.replace(/^module-(\d+)-lesson-(\d+)$/, "$1.$2") + " " + title;
}
