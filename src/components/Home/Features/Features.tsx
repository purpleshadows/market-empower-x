import { ReactElement } from 'react'
import styles from './features.module.css'
import { useI18n } from '@context/I18n'
import { msg } from '@utils/i18n'

interface FeatureItem {
  title: string
  description: string
}

const features: FeatureItem[] = [
  {
    title: msg('Self Sovereign Identity (SSI)'),
    description: msg(
      'To access a service offering, users will be required to identify themselves through a SSI verification process. Access to the service offering will only be granted if the user identity is validated and approved by the provider of the service offering.'
    )
  },
  {
    title: msg('Semantic Interoperability and Extensibility'),
    description: msg(
      'The description of the service offering conforms with generally accepted industry standards for exchanging data and data services (for example Gaia-X Self-Descriptions), allowing for semantic interoperability and extensibility.'
    )
  },
  {
    title: msg('Data Regulation Compliance'),
    description: msg(
      'Aligns with Gaia-X principles for trusted data spaces and supports secure, interoperable data exchange.'
    )
  },
  {
    title: msg('Cloud Agnostic Design'),
    description: msg(
      'Ability to select preferred cloud providers for computation & storage.'
    )
  }
]

export default function Features(): ReactElement {
  const { t } = useI18n()

  return (
    <section className={styles.featuresSection}>
      <div className={styles.container}>
        <div className={styles.grid}>
          {features.map((feature, index) => (
            <div key={index} className={styles.featureCard}>
              <div className={styles.featureHeader}>
                <div className={styles.iconContainer}>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M20 6L9 17L4 12"
                      stroke="black"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className={styles.featureTitle}>{t(feature.title)}</h3>
              </div>
              <p className={styles.featureDescription}>
                {t(feature.description)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
