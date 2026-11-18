// Display text for a compute job status.
//
// The Ocean node sends the status as English text (job.statusText, from its
// C2DStatusText list; older C2D engines used a few other texts). Code compares
// the raw text ('job finished', /fail/), so keep it as it is and only show it
// through computeStatusLabel(). A status this list does not know is shown as
// the node sent it.
import { msg, translate, TranslateVars } from './i18n'

const COMPUTE_STATUS_TEXTS = [
  msg('Warming up'),
  msg('Job started'),
  msg('Pulling algorithm image'),
  msg('Pulling algorithm image failed'),
  msg('Building algorithm image'),
  msg('Building algorithm image failed'),
  msg('Configuring volumes'),
  msg('Volume creation failed'),
  msg('Container creation failed'),
  msg('Provisioning data'),
  msg('Provisioning success'),
  msg('Data provisioning failed'),
  msg('Algorithm provisioning failed'),
  msg('Data upload to container failed'),
  msg('Running algorithm'),
  msg('Failed to run algorithm'),
  msg('Error: disk quota exceeded'),
  msg('Filtering results'),
  msg('Publishing results'),
  msg('Failed to get outputs folder'),
  msg('Failed to upload results to storage'),
  msg('Job settling'),
  msg('Job settled'),
  msg('Job settling failed'),
  msg('Job completed'),
  msg('Job finished')
]

// The node's texts differ in case and spacing between versions
// ('Running algorithm ' with a trailing space): match on a normalised form.
const normalise = (text: string): string =>
  text.trim().replace(/\s+/g, ' ').toLowerCase()

const KNOWN_STATUS = new Map(
  COMPUTE_STATUS_TEXTS.map((text) => [normalise(text), text])
)

/** job.statusText in the current language (raw text when it is unknown). */
export function computeStatusLabel(
  statusText: string | undefined | null,
  tr: (text: string, vars?: TranslateVars) => string = translate
): string {
  if (!statusText) return statusText ?? ''
  const known = KNOWN_STATUS.get(normalise(statusText))
  return known ? tr(known) : statusText
}
