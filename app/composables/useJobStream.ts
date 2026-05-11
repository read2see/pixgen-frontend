import type { MaybeRefOrGetter } from 'vue'
import type { JobEvent, JobStatus } from '~/types/api'

type StreamState = 'idle' | 'connecting' | 'streaming' | 'polling' | 'closed' | 'error'

interface UseJobStreamOptions {
  path: MaybeRefOrGetter<string | null | undefined>
  enabled?: MaybeRefOrGetter<boolean>
  pollingIntervalMs?: number
  onEvent?: (event: JobEvent) => void
  onFallbackPoll?: () => Promise<void> | void
  shouldStop?: () => boolean
}

const terminalJobStatuses: JobStatus[] = ['SUCCEEDED', 'FAILED', 'CANCELLED']
const connectingTimeoutMs = 30000
const quietStreamReconcileMs = 30000
const quietStreamCheckMs = 10000

export function isTerminalJobStatus(status: JobStatus) {
  return terminalJobStatuses.includes(status)
}

export function getJobStatusColor(status: JobStatus) {
  switch (status) {
    case 'SUCCEEDED':
      return 'success'
    case 'FAILED':
      return 'error'
    case 'CANCELLED':
      return 'neutral'
    case 'RUNNING':
      return 'primary'
    case 'PENDING':
    default:
      return 'warning'
  }
}

export function getJobStatusLabel(status: JobStatus) {
  return status.toLowerCase().replace(/^\w/, char => char.toUpperCase())
}

export function useJobStream(options: UseJobStreamOptions) {
  const api = useApiClient()
  const streamState = ref<StreamState>('idle')
  const streamError = ref('')

  let eventSource: EventSource | null = null
  let pollingTimer: ReturnType<typeof window.setInterval> | null = null
  let connectingTimer: ReturnType<typeof window.setTimeout> | null = null
  let streamHealthTimer: ReturnType<typeof window.setInterval> | null = null
  let lastMessageAt = 0
  let reconcilePending = false

  const isEnabled = () => options.enabled === undefined || toValue(options.enabled)
  const shouldStop = () => options.shouldStop?.() ?? false

  function clearConnectingTimer() {
    if (connectingTimer) {
      window.clearTimeout(connectingTimer)
      connectingTimer = null
    }
  }

  function clearStreamHealthTimer() {
    if (streamHealthTimer) {
      window.clearInterval(streamHealthTimer)
      streamHealthTimer = null
    }
  }

  function clearEventSource() {
    clearConnectingTimer()
    clearStreamHealthTimer()
    eventSource?.close()
    eventSource = null
  }

  function clearPolling() {
    if (pollingTimer) {
      window.clearInterval(pollingTimer)
      pollingTimer = null
    }
  }

  function stop() {
    clearEventSource()
    clearPolling()
    streamState.value = 'closed'
  }

  async function reconcileQuietStream() {
    if (!options.onFallbackPoll || shouldStop() || reconcilePending) {
      return
    }

    reconcilePending = true

    try {
      await options.onFallbackPoll()
      streamError.value = ''

      if (shouldStop()) {
        stop()
      }
    } catch (error) {
      streamError.value = getApiErrorMessage(error, 'Unable to refresh job status.')
    } finally {
      lastMessageAt = Date.now()
      reconcilePending = false
    }
  }

  function startStreamHealthChecks() {
    clearStreamHealthTimer()

    if (!options.onFallbackPoll) {
      return
    }

    streamHealthTimer = window.setInterval(() => {
      if (streamState.value !== 'streaming' || shouldStop()) {
        return
      }

      if (Date.now() - lastMessageAt >= quietStreamReconcileMs) {
        void reconcileQuietStream()
      }
    }, quietStreamCheckMs)
  }

  async function pollOnce() {
    if (!options.onFallbackPoll || shouldStop()) {
      stop()
      return
    }

    try {
      await options.onFallbackPoll()

      if (shouldStop()) {
        stop()
      }
    } catch (error) {
      streamState.value = 'error'
      streamError.value = getApiErrorMessage(error, 'Unable to refresh job status.')
    }
  }

  function startPolling() {
    clearEventSource()
    clearPolling()

    if (!options.onFallbackPoll || shouldStop()) {
      streamState.value = shouldStop() ? 'closed' : 'idle'
      return
    }

    streamState.value = 'polling'
    void pollOnce()
    pollingTimer = window.setInterval(() => void pollOnce(), options.pollingIntervalMs ?? 4000)
  }

  function connect() {
    if (!import.meta.client) {
      return
    }

    clearEventSource()
    clearPolling()
    streamError.value = ''

    const path = toValue(options.path)

    if (!isEnabled() || !path || shouldStop()) {
      streamState.value = 'idle'
      return
    }

    if (typeof EventSource === 'undefined') {
      startPolling()
      return
    }

    streamState.value = 'connecting'
    eventSource = new EventSource(api.url(path), {
      withCredentials: true
    })

    eventSource.onopen = () => {
      clearConnectingTimer()
      streamState.value = 'streaming'
      lastMessageAt = Date.now()
      startStreamHealthChecks()
    }

    const handleHeartbeat = () => {
      lastMessageAt = Date.now()
    }

    const handleMessage = (message: MessageEvent) => {
      lastMessageAt = Date.now()

      if (!message.data) {
        return
      }

      try {
        const event = normalizeJobEvent(JSON.parse(message.data))
        options.onEvent?.(event)
        streamError.value = ''

        if (shouldStop()) {
          stop()
        }
      } catch {
        streamError.value = 'A job update could not be parsed.'
      }
    }

    eventSource.onmessage = handleMessage

    for (const eventName of ['STATUS', 'PROGRESS', 'status', 'progress', 'job']) {
      eventSource.addEventListener(eventName, handleMessage)
    }

    for (const eventName of ['HEARTBEAT', 'heartbeat', 'ping']) {
      eventSource.addEventListener(eventName, handleHeartbeat)
    }

    connectingTimer = window.setTimeout(() => {
      if (streamState.value === 'connecting') {
        streamError.value = 'Live job updates are unavailable. Polling for status instead.'
        startPolling()
      }
    }, connectingTimeoutMs)

    eventSource.onerror = () => {
      clearConnectingTimer()
      streamError.value = 'Live job updates are unavailable. Polling for status instead.'
      startPolling()
    }
  }

  if (import.meta.client) {
    watch(
      () => [toValue(options.path), isEnabled()] as const,
      () => connect(),
      { immediate: true }
    )

    onUnmounted(stop)
  }

  return {
    streamState: readonly(streamState),
    streamError: readonly(streamError),
    reconnect: connect,
    stop
  }
}
