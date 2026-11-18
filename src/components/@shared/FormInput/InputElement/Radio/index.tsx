import { InputHTMLAttributes, ReactElement } from 'react'
import slugify from 'slugify'
import classNames from 'classnames/bind'
import styles from './index.module.css'
import Option from './Option'
import { useI18n } from '@context/I18n'

const cx = classNames.bind(styles)

interface InputRadioProps extends InputHTMLAttributes<HTMLInputElement> {
  options: string[]
  optionTitles?: string[]
  inputSize?: string
  prefixes?: string[]
  postfixes?: string[]
  actions?: string[]
  variant?: 'default' | 'accent'
}

export default function InputRadio({
  options,
  optionTitles,
  inputSize,
  prefixes,
  postfixes,
  actions,
  variant = 'default',
  ...props
}: InputRadioProps): ReactElement {
  const { t } = useI18n()
  return (
    <div className={styles.radioGroup}>
      {options &&
        (options as string[]).map((option: string, index: number) => (
          <div className={styles.radioWrap} key={index}>
            <input
              {...props}
              className={`${styles[props.type as string]} ${
                variant === 'accent' ? styles.accentRadio : ''
              }`}
              id={slugify(option)}
              title={t(optionTitles?.[index] || option)}
            />
            <label
              className={cx({
                [styles.radioLabel]: true,
                [inputSize]: inputSize
              })}
              htmlFor={slugify(option)}
              title={t(optionTitles?.[index] || option)}
            >
              <Option
                option={t(option)}
                prefix={prefixes?.[index]}
                postfix={postfixes?.[index]}
                action={actions?.[index]}
              />
            </label>
          </div>
        ))}
    </div>
  )
}
