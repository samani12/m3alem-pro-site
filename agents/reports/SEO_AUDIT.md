# MP-005 — Technical SEO audit
Status: **source-level review**; no live Search Console or ranking data was accessed.

## Existing SEO assets
- Static HTML service pages and supporting educational pages.
- `robots.txt`, `sitemap.xml`, `llms.txt`, and per-page canonical/metadata checks.
- `m3-search-intelligence/tests/test_site_seo.py` validates sitemap URLs map to files and that sitemap-listed pages have one title, non-empty meta description, robots directive, theme-color and exact canonical URL.
- `site-quality-audit.yml` schedules a weekly linkinator + Lighthouse audit and allows manual runs.

## Findings / follow-up
| ID | Finding | Evidence | Priority |
|---|---|---|---|
| SEO-01 | Current automated SEO tests focus on sitemap paths and core metadata, not title/description uniqueness or content quality | `test_site_seo.py` | P2 |
| SEO-02 | Lighthouse workflow hardcodes seven URLs; verify every sitemap page is covered | `.github/workflows/site-quality-audit.yml` | P2 |
| SEO-03 | LocalBusiness/Service structured data needs fact-by-fact validation against the real service area, opening hours, phone and service claims | HTML pages; business facts must not be invented | P1 |
| SEO-04 | No live Search Console query/page performance data was inspected | Not connected in this audit | Unknown |
| SEO-05 | Local search visibility and map-pack positions cannot be concluded from source files | Requires location/language/device-controlled measurement | Unknown |

## Safe next steps
1. Compare all sitemap URLs with deployed HTTP status and canonical destination.
2. Expand Lighthouse list from sitemap rather than maintaining a separate manual list.
3. Test schema with official validators; remove unsupported claims, fake reviews, unverified address or opening hours.
4. Connect Search Console read-only data for query, page, clicks, impressions, CTR and average position.
5. Track branded vs non-branded Marrakech queries separately and annotate any profile edits.

## No fabricated conclusions
This report does not claim improved rankings, traffic, indexation or Google Business visibility. Those require current external measurement.
