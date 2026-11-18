import { ReactElement } from 'react'
import { useUserPreferences } from '@context/UserPreferences'
import Input from '@shared/FormInput'
import { useI18n } from '@context/I18n'

export default function Debug(): ReactElement {
  const { t } = useI18n()
  const { debug, setDebug } = useUserPreferences()

  return (
    <Input
      label={t('Debug')}
      help={t('Show geeky information in some places, and in your console.')}
      name="debug"
      type="checkbox"
      options={[t('Activate Debug Mode')]}
      defaultChecked={debug === true}
      onChange={() => setDebug(!debug)}
    />
  )
}
