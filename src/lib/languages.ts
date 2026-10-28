import type { PublishedPage } from '@shadestack/core/schema'

/** A language's name in itself ("Nederlands", "English"), or its code where the runtime doesn't know it. */
function languageName(code: string): string {
  try {
    const name = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code
    return name.charAt(0).toLocaleUpperCase(code) + name.slice(1)
  } catch {
    return code
  }
}

/** What bindings read as `page.languages`: the page in each language it has an address in, the default first. */
export function pageLanguages(page: Pick<PublishedPage, 'alternates' | 'locale'>): { code: string, name: string, url: string, current: boolean }[] {
  return Object.entries(page.alternates).map(([code, url]) => ({ code, name: languageName(code), url, current: code === page.locale }))
}
