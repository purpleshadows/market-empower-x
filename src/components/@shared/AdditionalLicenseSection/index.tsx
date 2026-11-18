import { ChangeEvent, ReactElement, useState } from 'react'
import { Field } from 'formik'
import Input from '@shared/FormInput'
import { FileUpload } from '@components/@shared/FileUpload'
import Label from '@components/@shared/FormInput/Label'
import DeleteButton from '@shared/DeleteButton/DeleteButton'
import Tooltip from '@shared/atoms/Tooltip'
import Button from '@shared/atoms/Button'
import InfoIcon from '@images/info.svg'
import content from '../../../../content/publish/form.json'
import { getFieldContent } from '@utils/form'
import { FileItem } from '@utils/fileItem'
import {
  hasInvalidAdditionalLicenseFiles,
  getAdditionalLicenseTooltipText,
  LICENSE_UI
} from '@components/Publish/_license'
import {
  AdditionalLicenseSourceType,
  FormAdditionalLicenseFile
} from '@components/Publish/_types'
import styles from './index.module.css'
import { FILE_UPLOAD_CONFIG } from '../FileUpload/helper'
import { useI18n } from '@context/I18n'

interface AdditionalLicenseSectionProps {
  fieldPathPrefix: string
  additionalFiles: FormAdditionalLicenseFile[]
  additionalFilesUploading: Record<number, boolean>
  additionalFilesDeleting: Record<number, boolean>
  additionalFileSourceOptions: AdditionalLicenseSourceType[]
  primaryLicenseReady: boolean
  additionalLicenseSubtext: string
  onAdd: () => void
  onDelete: (index: number) => void
  onSourceChange: (
    index: number,
    sourceType: AdditionalLicenseSourceType
  ) => void
  onUpload: (
    index: number,
    fileItem: FileItem,
    onError: () => void
  ) => void | Promise<void>
  onUrlValidate?: (
    index: number,
    url: string,
    isValid: boolean,
    fileData?: unknown
  ) => void
}

interface AdditionalLicenseItemProps {
  fieldPathPrefix: string
  index: number
  additionalFile: FormAdditionalLicenseFile
  isUploading: boolean
  isDeleting: boolean
  additionalFileSourceOptions: AdditionalLicenseSourceType[]
  onDelete: () => void
  onSourceChange: (sourceType: AdditionalLicenseSourceType) => void
  onUpload: (fileItem: FileItem, onError: () => void) => void | Promise<void>
  onUrlValidate?: (url: string, isValid: boolean, fileData?: unknown) => void
}

function AdditionalLicenseItem({
  fieldPathPrefix,
  index,
  additionalFile,
  isUploading,
  isDeleting,
  additionalFileSourceOptions,
  onDelete,
  onSourceChange,
  onUpload,
  onUrlValidate
}: AdditionalLicenseItemProps): ReactElement {
  const { t, tc } = useI18n()
  const [isUrlValidating, setIsUrlValidating] = useState(false)
  const isNameDisabled = isUploading || isUrlValidating
  const fieldNamePrefix = `${fieldPathPrefix}[${index}]`

  return (
    <div className={styles.additionalLicenseItem}>
      <div className={styles.additionalLicenseFieldWrapper}>
        <div className={styles.additionalLicenseFieldHeader}>
          <div className={styles.additionalLicenseTitle}>
            <Label
              htmlFor={`${fieldNamePrefix}.name`}
              className={styles.itemTitleLabel}
            >
              {t('Additional File {number}', { number: index + 1 })}
            </Label>
            <Tooltip
              content={t(
                getAdditionalLicenseTooltipText(additionalFile.sourceType)
              )}
            >
              <InfoIcon className={styles.infoIcon} />
            </Tooltip>
          </div>
          <DeleteButton
            onClick={onDelete}
            loading={isDeleting}
            loadingText={t('Deleting...')}
            disabled={isDeleting}
          />
        </div>

        <div className={styles.additionalFileSourceWrapper}>
          <Field
            component={Input}
            name={`${fieldNamePrefix}.sourceType`}
            label={t(LICENSE_UI.sourceLabel)}
            type="select"
            options={additionalFileSourceOptions}
            sortOptions={false}
            required
            onChange={(event: ChangeEvent<HTMLSelectElement>) => {
              setIsUrlValidating(false)
              onSourceChange(event.target.value as AdditionalLicenseSourceType)
            }}
          />
        </div>

        <div className={styles.licenseUrlContainer}>
          <Field
            component={Input}
            name={`${fieldNamePrefix}.name`}
            label={t(LICENSE_UI.fileNameLabel)}
            placeholder={t('e.g. terms.pdf')}
            required
            disabled={isNameDisabled}
          />

          {additionalFile.sourceType === 'URL' ? (
            <Field
              {...getFieldContent('license', tc(content.metadata.fields))}
              component={Input}
              name={`${fieldNamePrefix}.url`}
              isAdditionalLicense
              errorClassName={styles.additionalLicenseError}
              onValidationLoadingChange={setIsUrlValidating}
              onValidationComplete={onUrlValidate}
            />
          ) : (
            <div className={styles.fileUploadField}>
              <Label htmlFor={`additional-file-${index}`} noMargin>
                {t(LICENSE_UI.fileLabel)}{' '}
                <span className={styles.required}>*</span>
              </Label>
              <FileUpload
                fileName={additionalFile.uploadedDocument?.name}
                fileSize={
                  additionalFile.uploadedDocument?.additionalInformation
                    ?.size as number | undefined
                }
                fileType={additionalFile.uploadedDocument?.fileType}
                buttonLabel={t('Upload File')}
                setFileItem={onUpload}
                buttonStyle="accent"
                disabled={!!additionalFile.uploadedDocument || isUploading}
                maxFileSizeKB={FILE_UPLOAD_CONFIG.MAX_LICENSE_FILE_SIZE_KB}
                showProgressBar={true}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AdditionalLicenseSection({
  fieldPathPrefix,
  additionalFiles,
  additionalFilesUploading,
  additionalFilesDeleting,
  additionalFileSourceOptions,
  primaryLicenseReady,
  additionalLicenseSubtext,
  onAdd,
  onDelete,
  onSourceChange,
  onUpload,
  onUrlValidate
}: AdditionalLicenseSectionProps): ReactElement | null {
  const { t } = useI18n()
  if (!primaryLicenseReady) return null
  const lastAdditionalFile = additionalFiles[additionalFiles.length - 1]
  const isLastAdditionalFileIncomplete = hasInvalidAdditionalLicenseFiles(
    lastAdditionalFile ? [lastAdditionalFile] : []
  )

  return (
    <div className={styles.root}>
      <div className={styles.additionalLicenseHeader}>
        <Label htmlFor={fieldPathPrefix} className={styles.headerLabel}>
          {t(LICENSE_UI.additionalFilesHeader)}
        </Label>
        <span className={styles.additionalLicenseSubtext}>
          {additionalLicenseSubtext}
        </span>
      </div>

      <div className={styles.items}>
        {additionalFiles.map((additionalFile, index) => (
          <AdditionalLicenseItem
            key={additionalFile.id}
            fieldPathPrefix={fieldPathPrefix}
            index={index}
            additionalFile={additionalFile}
            isUploading={!!additionalFilesUploading[index]}
            isDeleting={!!additionalFilesDeleting[index]}
            additionalFileSourceOptions={additionalFileSourceOptions}
            onDelete={() => onDelete(index)}
            onSourceChange={(sourceType) => onSourceChange(index, sourceType)}
            onUpload={(fileItem, onError) => onUpload(index, fileItem, onError)}
            onUrlValidate={
              onUrlValidate
                ? (url, isValid, fileData) =>
                    onUrlValidate(index, url, isValid, fileData)
                : undefined
            }
          />
        ))}
      </div>

      <div className={styles.additionalFilesButtonWrapper}>
        <Button
          style="ghost"
          type="button"
          onClick={onAdd}
          className={styles.addLicenseButton}
          disabled={!primaryLicenseReady || isLastAdditionalFileIncomplete}
        >
          {t(LICENSE_UI.addAdditionalFileButton)}
        </Button>
      </div>
    </div>
  )
}
