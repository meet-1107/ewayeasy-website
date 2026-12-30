// Which parts of the website have a Hindi version. The web app (/app), sign-in, the legal pages (the English text is
// the binding one) and internal pages stay in English only; a Hindi page links to their English page.
export const ENGLISH_ONLY_ROUTES = ['app', '(account)', 'open', 'cover', 'hi', 'privacy-policy', 'terms-and-conditions', 'refund-policy', 'disclaimer', 'feed.xml', 'sitemap.xml', 'sitemaps', 'robots.ts', 'authors', 'how-we-create-content', 'updates'];

/** Source that never shows text to a website visitor, or whose text must stay English (documents printed as PDF). */
export const SKIP_FILES = [/\.test\.tsx?$/, /^src\/webapp\//, /\/pdf\//, /^src\/components\/(templates\/(DocumentPreview|RuledPreview|previewParts|thermal)|tools\/invoice\/InvoicePreview)\./, /^src\/lib\/templates\/(presets|render|model|calc|currencies|legacy|upi|qr|pages)/, /^src\/lib\/(analytics|covers|sitemaps|videos|signin)\.ts$/, /^src\/lib\/(updates|formText)\.ts$/];
