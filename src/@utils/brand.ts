import siteContent from '../../content/site.json'

// Read from the untranslated site.json: the active brand must not depend on
// the interface language (siteContent from MarketMetadata is translated).
export const isEmpowerBrand: boolean = siteContent.siteTitle
  .toLowerCase()
  .includes('empower-x')
