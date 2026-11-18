import { ReactElement, useEffect, useState } from 'react'
import { format, formatDistance, Locale as DateLocale } from 'date-fns'
import { ca, es } from 'date-fns/locale'
import { useI18n } from '@context/I18n'

// English keeps date-fns' default (en-US) formatting, as before.
const DATE_LOCALES: Record<string, DateLocale | undefined> = { ca, es }

interface TimeProps {
  date: string
  relative?: boolean
  isUnix?: boolean
  displayFormat?: string
  className?: string
}

export default function Time({
  date,
  relative,
  isUnix,
  displayFormat,
  className
}: TimeProps): ReactElement {
  const { locale } = useI18n()
  const dateLocale = DATE_LOCALES[locale]
  const [dateIso, setDateIso] = useState<string>()
  const [dateNew, setDateNew] = useState<Date>()

  useEffect(() => {
    if (!date) return
    const dateNew = isUnix ? new Date(Number(date)) : new Date(date)
    setDateIso(dateNew.toISOString())
    setDateNew(dateNew)
  }, [date, isUnix])

  return !dateIso || !dateNew ? (
    <></>
  ) : (
    <time
      title={format(dateNew, displayFormat || 'PPppp', { locale: dateLocale })}
      dateTime={dateIso}
      className={className || undefined}
    >
      {relative
        ? formatDistance(dateNew, Date.now(), {
            addSuffix: true,
            locale: dateLocale
          })
        : format(dateNew, displayFormat || 'PP', { locale: dateLocale })}
    </time>
  )
}
