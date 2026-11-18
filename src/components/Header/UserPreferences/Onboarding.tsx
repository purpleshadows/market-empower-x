import { ReactElement } from 'react'
import { useUserPreferences } from '@context/UserPreferences'
import Input from '@shared/FormInput'
import { useI18n } from '@context/I18n'

export default function Onboarding(): ReactElement {
  const { t } = useI18n()
  const { showOnboardingModule, setShowOnboardingModule } = useUserPreferences()

  return (
    <Input
      label={t('Onboarding')}
      help={t('Show the onboarding tutorial module on the homepage.')}
      name="onboarding"
      type="checkbox"
      options={[t('Show onboarding tutorial')]}
      checked={showOnboardingModule}
      onChange={() => setShowOnboardingModule(!showOnboardingModule)}
    />
  )
}
