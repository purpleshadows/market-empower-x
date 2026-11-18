import { useFormikContext } from 'formik'
import { ReactElement, useState, useEffect } from 'react'
import Input from '@components/@shared/FormInput'
import SectionContainer from '../../../@shared/SectionContainer/SectionContainer'
import Button from '@components/@shared/atoms/Button'
import InputGroup from '@components/@shared/FormInput/InputGroup'
import InputElement from '@components/@shared/FormInput/InputElement'
import { isAddress } from 'ethers'
import { toast } from 'react-toastify'
import styles from './index.module.css'
import DeleteButton from '@components/@shared/DeleteButton/DeleteButton'
import AddIcon from '@images/add_param.svg'
import Label from '../../../@shared/FormInput/Label'
import ContainerForm from '../../../@shared/atoms/ContainerForm'
import Tooltip from '@shared/atoms/Tooltip'
import Markdown from '@shared/Markdown'
import { useI18n } from '@context/I18n'
import { msg } from '@utils/i18n'

// Dropdown values (compared in the code below), in the order the select shows
// them; their labels are translated where rendered.
const SELECT_OPTION = msg('Please select an option')
const ALLOW_ALL = msg('Allow all addresses')
const ALLOW_SPECIFIC = msg('Allow specific addresses')
const DENY_ALL = msg('Deny all addresses')
const DENY_SPECIFIC = msg('Deny specific addresses')
const ALLOW_OPTIONS = [ALLOW_ALL, ALLOW_SPECIFIC, SELECT_OPTION]
const DENY_OPTIONS = [DENY_ALL, DENY_SPECIFIC, SELECT_OPTION]

interface AccessRulesSectionProps {
  fieldPrefix?: string
}

export default function AccessRulesSection({
  fieldPrefix = 'credentials'
}: AccessRulesSectionProps = {}): ReactElement {
  const { t } = useI18n()
  const { values, setFieldValue } = useFormikContext<any>()
  const [allowInputValue, setAllowInputValue] = useState(
    values.credentials?.allowInputValue || ''
  )
  const [denyInputValue, setDenyInputValue] = useState(
    values.credentials?.denyInputValue || ''
  )
  const [allowDropdownValue, setAllowDropdownValue] = useState(
    'Please select an option'
  )
  const [denyDropdownValue, setDenyDropdownValue] = useState(
    'Please select an option'
  )

  const getFieldValue = (field: string) => {
    if (fieldPrefix === 'credentials') {
      return values.credentials?.[field] || []
    } else if (fieldPrefix === 'services[0].credentials') {
      return values.services?.[0]?.credentials?.[field] || []
    }
    return []
  }

  const allowList = getFieldValue('allow')
  const denyList = getFieldValue('deny')

  const hasAllowAll = allowList.includes('*')
  const hasDenyAll = denyList.includes('*')

  useEffect(() => {
    if (allowDropdownValue === 'Allow all addresses') {
      if (!allowList.includes('*')) {
        setFieldValue(`${fieldPrefix}.allow`, ['*'])
      }
      setAllowInputValue('')
    }
  }, [allowDropdownValue, allowList, setFieldValue])

  useEffect(() => {
    if (denyDropdownValue === 'Deny all addresses') {
      if (!denyList.includes('*')) {
        setFieldValue(`${fieldPrefix}.deny`, ['*'])
      }
      setDenyInputValue('')
      if (fieldPrefix === 'credentials') {
        setFieldValue('credentials.denyInputValue', '')
      }
    }
  }, [denyDropdownValue, denyList, setFieldValue])

  useEffect(() => {
    if (hasAllowAll && allowDropdownValue !== 'Allow all addresses') {
      setAllowDropdownValue('Allow all addresses')
    } else if (
      !hasAllowAll &&
      allowList.length > 0 &&
      allowDropdownValue !== 'Allow specific addresses'
    ) {
      setAllowDropdownValue('Allow specific addresses')
    }
  }, [hasAllowAll, allowList.length, allowDropdownValue])

  useEffect(() => {
    if (hasDenyAll && denyDropdownValue !== 'Deny all addresses') {
      setDenyDropdownValue('Deny all addresses')
    } else if (
      !hasDenyAll &&
      denyList.length > 0 &&
      denyDropdownValue !== 'Deny specific addresses'
    ) {
      setDenyDropdownValue('Deny specific addresses')
    }
  }, [hasDenyAll, denyList.length, denyDropdownValue])

  const handleAddAllowAddress = (e: React.FormEvent) => {
    e.preventDefault()

    if (allowDropdownValue === 'Please select an option') {
      toast.error(t('Please select an option for Allow ETH Address'))
      return
    }

    if (!allowInputValue.trim()) {
      toast.error(t('Please enter an address'))
      return
    }

    if (!(allowInputValue === '*' || isAddress(allowInputValue))) {
      toast.error(t('Wallet address is invalid'))
      return
    }

    if (allowList.includes(allowInputValue.toLowerCase())) {
      toast.error(t('Wallet address already added to the allow list'))
      return
    }

    const newAllowList = [...allowList, allowInputValue.toLowerCase()]
    setFieldValue(`${fieldPrefix}.allow`, newAllowList)
    setAllowInputValue('')
    if (fieldPrefix === 'credentials') {
      setFieldValue('credentials.allowInputValue', '')
    }
  }

  const handleDeleteAllowAddress = (addressToDelete: string) => {
    const newAllowList = allowList.filter(
      (address) => address !== addressToDelete
    )
    setFieldValue(`${fieldPrefix}.allow`, newAllowList)

    if (addressToDelete === '*') {
      setAllowDropdownValue('Please select an option')
    }
  }

  const handleAddDenyAddress = (e: React.FormEvent) => {
    e.preventDefault()

    if (denyDropdownValue === 'Please select an option') {
      toast.error(t('Please select an option for Deny ETH Address'))
      return
    }

    if (!denyInputValue.trim()) {
      toast.error(t('Please enter an address'))
      return
    }

    if (!(denyInputValue === '*' || isAddress(denyInputValue))) {
      toast.error(t('Wallet address is invalid'))
      return
    }

    if (denyList.includes(denyInputValue.toLowerCase())) {
      toast.error(t('Wallet address already added to the deny list'))
      return
    }

    const newDenyList = [...denyList, denyInputValue.toLowerCase()]
    setFieldValue(`${fieldPrefix}.deny`, newDenyList)
    setDenyInputValue('')
    if (fieldPrefix === 'credentials') {
      setFieldValue('credentials.denyInputValue', '')
    }
  }

  const handleDeleteDenyAddress = (addressToDelete: string) => {
    const newDenyList = denyList.filter(
      (address) => address !== addressToDelete
    )
    setFieldValue(`${fieldPrefix}.deny`, newDenyList)

    if (addressToDelete === '*') {
      setDenyDropdownValue('Please select an option')
    }
  }

  const handleAllowDropdownChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const { value } = e.target
    setAllowDropdownValue(value)
  }

  const handleDenyDropdownChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const { value } = e.target
    setDenyDropdownValue(value)
  }

  return (
    <SectionContainer title={t('Access Rules')} gap="16px">
      <ContainerForm>
        <div>
          <Label htmlFor="allowDropdown">
            {t('Allow ETH Address')}
            <Tooltip
              content={
                <Markdown
                  text={t(
                    "Web3 wallet addresses are used to control access to registered assets. Indicate specific wallet addresses to allow access to the asset, or allow access to all wallets by selecting 'Allow all addresses'."
                  )}
                />
              }
            />
          </Label>

          <Input
            name="allowDropdown"
            type="select"
            selectStyle="accent"
            size="default"
            options={hasAllowAll ? [ALLOW_ALL] : ALLOW_OPTIONS}
            optionTitles={(hasAllowAll ? [ALLOW_ALL] : ALLOW_OPTIONS).map(
              (option) => t(option)
            )}
            sortOptions={false}
            value={allowDropdownValue}
            onChange={handleAllowDropdownChange}
            disabled={hasAllowAll}
          />
          {hasAllowAll && (
            <div
              style={{
                fontSize: '14px',
                color: '#666666',
                fontStyle: 'italic',
                marginTop: '8px'
              }}
            >
              {t('All wallet addresses are allowed access.')}
            </div>
          )}
        </div>

        {allowDropdownValue === 'Allow specific addresses' && !hasAllowAll && (
          <>
            <InputElement
              name="allowAddress"
              placeholder={t('e.g. 0xea9889df0f0f9f7f4f6fsdffa3a5a6a7aa')}
              value={allowInputValue}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setAllowInputValue(e.target.value)
                if (fieldPrefix === 'credentials') {
                  setFieldValue('credentials.allowInputValue', e.target.value)
                }
              }}
            />
            <Button
              style="gradient"
              onClick={handleAddAllowAddress}
              type="button"
              disabled={!allowInputValue.trim()}
            >
              <AddIcon /> {t('Add new address')}
            </Button>
          </>
        )}

        {allowList.length > 0 && (
          <div className={styles.addressList}>
            {allowList.map((address, index) => (
              <InputGroup key={`allow-${index}`}>
                <InputElement
                  name={`allowAddress-${index}`}
                  value={address === '*' ? t('All Wallets (*)') : address}
                  disabled
                />
                <DeleteButton
                  onClick={() => handleDeleteAllowAddress(address)}
                />
              </InputGroup>
            ))}
          </div>
        )}
      </ContainerForm>

      <ContainerForm gap="16px">
        <div>
          <Label htmlFor="denyDropdown">
            {t('Deny ETH Address')}
            <Tooltip
              content={
                <Markdown
                  text={t(
                    "Web3 wallet addresses are used to control access to registered assets. Indicate specific wallet addresses to deny access to the asset, or deny access to all wallets by selecting 'Deny all addresses'."
                  )}
                />
              }
            />
          </Label>

          <Input
            name="denyDropdown"
            type="select"
            selectStyle="accent"
            options={hasDenyAll ? [DENY_ALL] : DENY_OPTIONS}
            optionTitles={(hasDenyAll ? [DENY_ALL] : DENY_OPTIONS).map(
              (option) => t(option)
            )}
            sortOptions={false}
            hideLabel
            value={denyDropdownValue}
            onChange={handleDenyDropdownChange}
            disabled={hasDenyAll}
          />
          {hasDenyAll && (
            <div
              style={{
                fontSize: '14px',
                color: '#666666',
                fontStyle: 'italic',
                marginTop: '8px'
              }}
            >
              {t('All wallet addresses are denied access.')}
            </div>
          )}
        </div>

        {denyDropdownValue === 'Deny specific addresses' && !hasDenyAll && (
          <>
            <InputElement
              name="denyAddress"
              placeholder={t('e.g. 0xea9889df0f0f9f7f4f6fsdffa3a5a6a7aa')}
              value={denyInputValue}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setDenyInputValue(e.target.value)
                if (fieldPrefix === 'credentials') {
                  setFieldValue('credentials.denyInputValue', e.target.value)
                }
              }}
            />
            <Button
              style="gradient"
              onClick={handleAddDenyAddress}
              type="button"
              disabled={!denyInputValue.trim()}
            >
              <AddIcon /> {t('Add new address')}
            </Button>
          </>
        )}

        {denyList.length > 0 && (
          <div className={styles.addressList}>
            {denyList.map((address, index) => (
              <InputGroup key={`deny-${index}`}>
                <InputElement
                  name={`denyAddress-${index}`}
                  value={address === '*' ? t('All Wallets (*)') : address}
                  disabled
                />
                <DeleteButton
                  onClick={() => handleDeleteDenyAddress(address)}
                />
              </InputGroup>
            ))}
          </div>
        )}
      </ContainerForm>
    </SectionContainer>
  )
}
