// Smooth-scroll to an in-page section by id. We scroll manually (rather than
// using #anchors) so we never collide with the HashRouter's URL hash.
export function scrollToId(id: string, offset = 76) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: "smooth" });
}
