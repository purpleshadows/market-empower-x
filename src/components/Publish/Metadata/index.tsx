import Input from '@shared/FormInput'
import { Field, useFormikContext } from 'formik'
import { ReactElement, useMemo } from 'react'
import formContent from '../../../../content/publish/form.json'
import { getFieldContent } from '@utils/form'
import { FileUpload } from '@components/@shared/FileUpload'
import Label from '@components/@shared/FormInput/Label'
import AdditionalLicenseSection from '@shared/AdditionalLicenseSection'
import useMetadata from './useMetadata'

import SectionContainer from '../../@shared/SectionContainer/SectionContainer'
import styles from './index.module.css'
import DockerRegistryChecksum from '@shared/DockerRegistryChecksum'
import { FormPublishData } from '../_types'
import { useI18n } from '@context/I18n'

export default function MetadataFields(): ReactElement {
  const { t, tc } = useI18n()
  const content = useMemo(() => tc(formContent), [tc])
  const { setFieldTouched, setFieldValue } = useFormikContext<FormPublishData>()
  const {
    values,
    assetTypeOptions,
    dockerImageOptions,
    additionalFiles,
    additionalFilesUploading,
    additionalFilesDeleting,
    additionalFileSourceOptions,
    additionalLicenseSubtext,
    primaryLicenseType,
    primaryLicenseReady,
    handleLicenseFileUpload,
    handleAdditionalFileUpload,
    handleNewAdditionalFile,
    handleDeleteAdditionalFile,
    handleAdditionalFileSourceChange,
    handleResetPrimaryUploadedLicense,
    languageOptions,
    languageOptionTitles,
    getCurrentDescriptionLanguageName,
    handleDescriptionLanguageChange
  } = useMetadata()
  const primaryUploadedLicenseDocument =
    values.metadata.uploadedLicense?.licenseDocuments?.[0]
  const linksFieldContent = getFieldContent('links', content.metadata.fields)

  return (
    <>
      <Field
        {...getFieldContent('nft', content.metadata.fields)}
        component={Input}
        name="metadata.nft"
      />
      <Field
        {...getFieldContent('name', content.metadata.fields)}
        component={Input}
        name="metadata.name"
      />
      <Field
        {...getFieldContent('description', content.metadata.fields)}
        component={Input}
        name="metadata.description"
        rows={7}
      />
      <Field
        {...getFieldContent('descriptionLanguage', content.metadata.fields)}
        component={Input}
        name="metadata.descriptionLanguage"
        type="select"
        selectStyle="serviceLanguage"
        options={languageOptions}
        optionTitles={languageOptionTitles}
        sortOptions={false}
        value={getCurrentDescriptionLanguageName()}
        onChange={(e) => handleDescriptionLanguageChange(e.target.value)}
      />
      <Field
        {...getFieldContent('descriptionDirection', content.metadata.fields)}
        component={Input}
        name="metadata.descriptionDirection"
        readOnly
      />
      <Field
        {...getFieldContent('tags', content.metadata.fields)}
        component={Input}
        name="metadata.tags"
      />
      <Field
        {...getFieldContent('author', content.metadata.fields)}
        component={Input}
        name="metadata.author"
      />
      <Field
        {...getFieldContent('copyrightHolder', content.metadata.fields)}
        component={Input}
        name="metadata.copyrightHolder"
      />
      <Field
        {...getFieldContent('providedBy', content.metadata.fields)}
        component={Input}
        name="metadata.providedBy"
      />
      {/* v4/v5 publish toggle — hidden until the v4 DDO build/sign backend is
          wired. Field wiring (form.json, _constants, _types) is kept so this
          can be re-enabled by uncommenting once the backend branch exists. */}
      {/* <Field
        {...getFieldContent('ddoVersion', content.metadata.fields)}
        component={Input}
        name="metadata.ddoVersion"
      /> */}
      <SectionContainer
        title={linksFieldContent.label}
        help={linksFieldContent.help}
      >
        <Field
          {...linksFieldContent}
          component={Input}
          name="metadata.links"
          hideLabel
        />
      </SectionContainer>

      <Field
        {...getFieldContent('type', content.metadata.fields)}
        component={Input}
        name="metadata.type"
        options={assetTypeOptions}
      />
      {values.metadata.type === 'dataset' && (
        <div className={styles.consentContainer}>
          <Field
            {...getFieldContent('dataSubjectConsent', content.metadata.fields)}
            component={Input}
            name="metadata.dataSubjectConsent"
            optionTitles={[
              t(
                'I confirm that I have the consent of data subjects/holders to publish this asset'
              )
            ]}
          />
        </div>
      )}

      {values.metadata.type === 'algorithm' && (
        <>
          <SectionContainer title={t('Docker configuration')} required>
            <Field
              {...getFieldContent('dockerImage', content.metadata.fields)}
              component={Input}
              name="metadata.dockerImage"
              options={dockerImageOptions}
            />
            {values.metadata.dockerImage === 'custom' && (
              <>
                <Field
                  {...getFieldContent(
                    'dockerImageCustom',
                    content.metadata.fields
                  )}
                  component={Input}
                  name="metadata.dockerImageCustom"
                />
                <Field
                  {...getFieldContent(
                    'dockerImageChecksum',
                    content.metadata.fields
                  )}
                  component={Input}
                  name="metadata.dockerImageCustomChecksum"
                />
                {values.metadata.dockerImageCustom &&
                  values.metadata.dockerImageCustomTag &&
                  !values.metadata.dockerImageCustomChecksum && (
                    <DockerRegistryChecksum
                      image={values.metadata.dockerImageCustom}
                      tag={values.metadata.dockerImageCustomTag}
                      onChecksumResolved={async (checksum) => {
                        await setFieldValue(
                          'metadata.dockerImageCustomChecksum',
                          checksum,
                          true
                        )
                        await setFieldTouched(
                          'metadata.dockerImageCustomChecksum',
                          false,
                          false
                        )
                      }}
                    />
                  )}
                <Field
                  {...getFieldContent(
                    'dockerImageCustomEntrypoint',
                    content.metadata.fields
                  )}
                  component={Input}
                  name="metadata.dockerImageCustomEntrypoint"
                />
              </>
            )}
          </SectionContainer>
        </>
      )}

      <SectionContainer title={t('License Type')} required>
        <div
          className={`${styles.licenseContainer} ${styles.licenseInteractionScope}`}
        >
          <div className={styles.licenseDropdownWrapper}>
            <Field
              {...getFieldContent(
                'licenseTypeSelection',
                content.metadata.fields
              )}
              component={Input}
              name="metadata.licenseTypeSelection"
              optionTitles={[t('URL'), t('Upload license file')]}
              sortOptions={false}
            />
          </div>

          {primaryLicenseType === 'URL' && (
            <div className={styles.licenseUrlContainer}>
              <Field
                {...getFieldContent('license', content.metadata.fields)}
                component={Input}
                name="metadata.licenseUrl"
              />
            </div>
          )}

          {primaryLicenseType === 'Upload license file' && (
            <div className={styles.licenseUrlContainer}>
              <Label htmlFor="license" className={styles.primaryLicenseLabel}>
                {t('License File')} <span className={styles.required}>*</span>
              </Label>
              <FileUpload
                fileName={values.metadata.uploadedLicense?.name}
                fileSize={
                  primaryUploadedLicenseDocument?.additionalInformation
                    ?.size as number | undefined
                }
                fileType={primaryUploadedLicenseDocument?.fileType}
                buttonLabel={t('Upload File')}
                setFileItem={handleLicenseFileUpload}
                buttonStyle="accent"
                disabled={!!primaryUploadedLicenseDocument}
                onReset={handleResetPrimaryUploadedLicense}
                showProgressBar={true}
                maxFileSizeKB={700}
              />
            </div>
          )}

          <AdditionalLicenseSection
            fieldPathPrefix="metadata.additionalLicenseFiles"
            additionalFiles={additionalFiles}
            additionalFilesUploading={additionalFilesUploading}
            additionalFilesDeleting={additionalFilesDeleting}
            additionalFileSourceOptions={additionalFileSourceOptions}
            primaryLicenseReady={primaryLicenseReady}
            additionalLicenseSubtext={additionalLicenseSubtext}
            onAdd={handleNewAdditionalFile}
            onDelete={handleDeleteAdditionalFile}
            onSourceChange={handleAdditionalFileSourceChange}
            onUpload={handleAdditionalFileUpload}
          />
        </div>
      </SectionContainer>

      <div className={styles.termsAndConditionsContainer}>
        <Field
          {...getFieldContent('termsAndConditions', content.metadata.fields)}
          component={Input}
          name="metadata.termsAndConditions"
          optionTitles={[t('Terms and Conditions')]}
        />
      </div>
    </>
  )
}
