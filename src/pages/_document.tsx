import Document, { Html, Head, Main, NextScript } from 'next/document'
// content/site.json is swapped per brand at build time (scripts/apply-brand.cjs).
import siteContent from '../../content/site.json'

// The app renders only in the browser (_app returns null until mounted), so
// link previews (Slack, LinkedIn, WhatsApp, X) and crawlers that don't run JS
// would otherwise see no brand metadata. These static tags come from the
// active brand's site.json; per-page tags from <Seo> are added on the client.
const site = siteContent as typeof siteContent & { themeColor?: string }
const shareImage = `${site.siteUrl}${site.siteImage}`

class MyDocument extends Document {
  render() {
    return (
      <Html>
        <Head>
          <script src="/runtime-config.js" />
          <meta name="description" content={site.siteDescription} />
          <meta property="og:site_name" content={site.siteTitle} />
          <meta property="og:title" content={site.siteTitle} />
          <meta property="og:description" content={site.siteDescription} />
          <meta property="og:type" content="website" />
          <meta property="og:image" content={shareImage} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:image" content={shareImage} />
          {site.themeColor && (
            <meta name="theme-color" content={site.themeColor} />
          )}
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}

export default MyDocument
