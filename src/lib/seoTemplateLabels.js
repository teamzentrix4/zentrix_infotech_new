export function isSeoTemplateLabel(value) {
  return /^(?:zentrix infotech|seo page content(?: template)?)$/i.test(String(value ?? '').trim());
}
