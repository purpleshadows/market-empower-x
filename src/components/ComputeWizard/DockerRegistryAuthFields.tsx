import { ReactElement } from 'react'
import { Field } from 'formik'
import Input from '@shared/FormInput'
import styles from './DockerRegistryAuthFields.module.css'
import { useI18n } from '@context/I18n'

export default function DockerRegistryAuthFields(): ReactElement {
  const { t } = useI18n()
  return (
    <section
      className={styles.container}
      aria-labelledby="docker-registry-auth-title"
      aria-live="polite"
    >
      <h3 id="docker-registry-auth-title">{t('Private Docker registry')}</h3>
      <p>
        {t(
          'The compute provider could not access the algorithm image. Enter the registry credentials if the image is private, then retry initialization. They are encrypted for the Ocean Node and are not stored in the asset metadata.'
        )}
      </p>
      <div className={styles.fields}>
        <Field
          component={Input}
          name="dockerRegistryUsername"
          label={t('Registry username')}
          type="text"
          autoComplete="username"
          required
        />
        <Field
          component={Input}
          name="dockerRegistryPassword"
          label={t('Registry password or access token')}
          type="password"
          autoComplete="new-password"
          required
        />
      </div>
    </section>
  )
}
