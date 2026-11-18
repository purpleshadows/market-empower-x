import { ReactElement } from 'react'
import { useUserPreferences } from '@context/UserPreferences'
import Input from '@shared/FormInput'
import { useI18n } from '@context/I18n'

export default function ExternalContent(): ReactElement {
  const { t } = useI18n()
  const { allowExternalContent, setAllowExternalContent } = useUserPreferences()

  return (
    <Input
      label={t('External content')}
      help={t("Load content from external sources in the assets' description.")}
      name="external content"
      type="checkbox"
      options={[t('Allow external content')]}
      checked={allowExternalContent === true}
      onChange={() => setAllowExternalContent(!allowExternalContent)}
    />
  )
}
