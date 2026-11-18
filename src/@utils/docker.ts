import { LoggerInstance } from '@oceanprotocol/lib'
import axios from 'axios'
import { toast } from 'react-toastify'
import { dockerHubProxyUrl } from '../../app.config.cjs'
import { msg, translate } from './i18n'

// English errors returned by /api/docker/checksum (src/pages/api/docker/checksum.ts),
// shown translated; any other text from the response shows as it comes.
const CHECKSUM_API_ERRORS = [
  msg('Enter a valid Docker Hub image and tag.'),
  msg('Docker Hub username and access token are required.'),
  msg('Docker Hub authentication failed.'),
  msg('The Docker image does not include a Linux/amd64 manifest.'),
  msg(
    'Docker Hub authentication failed. Check the username and read-only access token.'
  ),
  msg('Docker image or tag not found.'),
  msg('Docker Hub could not resolve this image checksum.')
]

export interface dockerContainerInfo {
  exists: boolean
  checksum: string
}

export interface DockerRegistryCredentials {
  username: string
  password: string
}

export interface DockerImageReference {
  image: string
  tag: string
}

export interface ConcreteDockerImageTag {
  tag: string
  checksum: string
}

const CONCRETE_TAG_CACHE_TTL_MS = 5 * 60 * 1000
const concreteTagRequests = new Map<
  string,
  { expiresAt: number; request: Promise<ConcreteDockerImageTag> }
>()

const dockerTagPattern = /^[\w][\w.-]{0,127}$/

export function parseDockerImageReference(
  reference: string = ''
): DockerImageReference {
  const normalizedReference = reference?.trim()

  if (!normalizedReference) {
    throw new Error(translate('Docker image is required'))
  }
  if (/\s/.test(normalizedReference)) {
    throw new Error(translate('Docker image cannot contain whitespace'))
  }
  if (normalizedReference.includes('@')) {
    throw new Error(
      translate(
        'Docker digest references are not supported. Provide the digest in the checksum field.'
      )
    )
  }

  const lastSlashIndex = normalizedReference.lastIndexOf('/')
  const lastColonIndex = normalizedReference.lastIndexOf(':')
  const hasTag = lastColonIndex > lastSlashIndex
  const image = hasTag
    ? normalizedReference.slice(0, lastColonIndex)
    : normalizedReference
  const tag = hasTag ? normalizedReference.slice(lastColonIndex + 1) : ''

  if (!image) {
    throw new Error(translate('Docker image is required'))
  }
  if (hasTag && !dockerTagPattern.test(tag)) {
    throw new Error(translate('Docker image tag is invalid'))
  }

  return { image, tag }
}

export function normalizeDockerImageReference(
  reference: string = '',
  fallbackTag = ''
): DockerImageReference {
  const parsedReference = parseDockerImageReference(reference)
  const tag = parsedReference.tag || fallbackTag.trim()

  if (!tag) {
    throw new Error(translate('Docker image tag is required'))
  }
  if (!dockerTagPattern.test(tag)) {
    throw new Error(translate('Docker image tag is invalid'))
  }

  return { image: parsedReference.image, tag }
}

export function resolveDockerImageReferenceForPreview(
  reference: string = '',
  fallbackTag = ''
): DockerImageReference {
  try {
    const parsedReference = parseDockerImageReference(reference)
    return {
      image: parsedReference.image,
      tag: parsedReference.tag || fallbackTag.trim()
    }
  } catch {
    return {
      image: reference.trim(),
      tag: fallbackTag.trim()
    }
  }
}

export async function getContainerChecksum(
  image: string,
  tag: string,
  credentials?: DockerRegistryCredentials
): Promise<dockerContainerInfo> {
  const containerInfo: dockerContainerInfo = {
    exists: false,
    checksum: null
  }
  try {
    const response = credentials
      ? await axios.post(
          '/api/docker/checksum',
          {
            image,
            tag,
            username: credentials.username,
            password: credentials.password
          },
          {
            headers: {
              'Cache-Control': 'no-store'
            }
          }
        )
      : await axios.post(dockerHubProxyUrl, {
          image,
          tag
        })

    if (credentials) {
      const checksum = response?.data?.result?.checksum
      if (!response?.data?.success || !checksum) {
        toast.error(
          translate('Could not resolve the private Docker image checksum.')
        )
        return containerInfo
      }

      containerInfo.exists = true
      containerInfo.checksum = checksum
      return containerInfo
    }

    if (
      !response ||
      response.status !== 200 ||
      response.data.status !== 'success'
    ) {
      toast.error(
        translate(
          'Could not fetch docker hub image informations. If you have it hosted in a 3rd party repository please fill in the container checksum manually.'
        )
      )
      return containerInfo
    }
    containerInfo.exists = true
    containerInfo.checksum = response.data.result.checksum
    return containerInfo
  } catch (error) {
    LoggerInstance.error('Could not resolve Docker image checksum')

    const responseMessage = axios.isAxiosError(error)
      ? error.response?.data?.error
      : undefined
    toast.error(
      typeof responseMessage === 'string'
        ? CHECKSUM_API_ERRORS.includes(responseMessage)
          ? translate(responseMessage)
          : responseMessage
        : credentials
        ? translate('Could not resolve the private Docker image checksum.')
        : translate(
            'Could not fetch docker hub image informations. If you have it hosted in a 3rd party repository please fill in the container checksum manually.'
          )
    )
    return containerInfo
  }
}

export async function getConcreteDockerImageTag(
  image: string,
  tag: string
): Promise<ConcreteDockerImageTag> {
  if (tag !== 'latest') {
    const containerInfo = await getContainerChecksum(image, tag)
    if (!containerInfo.checksum) {
      throw new Error(
        translate('Could not resolve the checksum for {image}.', {
          image: `${image}:${tag}`
        })
      )
    }
    return { tag, checksum: containerInfo.checksum }
  }

  const cacheKey = `${image}:${tag}`
  const cachedRequest = concreteTagRequests.get(cacheKey)
  if (cachedRequest && cachedRequest.expiresAt > Date.now()) {
    return cachedRequest.request
  }

  const request = axios
    .post('/api/docker/concrete-tag', { image, tag })
    .then((response) => {
      const result = response?.data?.result as ConcreteDockerImageTag
      if (!response?.data?.success || !result?.tag || !result?.checksum) {
        throw new Error(
          translate('Could not resolve a concrete version tag for {image}.', {
            image: `${image}:${tag}`
          })
        )
      }
      return result
    })
    .catch((error) => {
      concreteTagRequests.delete(cacheKey)
      throw error
    })

  concreteTagRequests.set(cacheKey, {
    expiresAt: Date.now() + CONCRETE_TAG_CACHE_TTL_MS,
    request
  })
  return request
}
