import { ForesightManager } from 'js.foresight'
import type {
  ForesightElement,
  ForesightRegisterOptions,
  ForesightRegisterResult,
} from 'js.foresight'
import { onUnmounted, ref } from 'vue'

interface RegisteredElement {
  element: ForesightElement
  registration: ForesightRegisterResult
}

export function useForesight() {
  const registeredElements = ref(new Set<RegisteredElement>())

  const register = ({ element, callback, ...options }: ForesightRegisterOptions) => {
    if (!element) return

    const registration = ForesightManager.instance.register({
      element,
      callback,
      unregisterOnCallback: false,
      ...options,
    })

    registeredElements.value.add({ element, registration })
    return registration
  }

  const unregister = (element: ForesightElement) => {
    for (const item of registeredElements.value) {
      if (item.element === element) {
        ForesightManager.instance.unregister(element)
        registeredElements.value.delete(item)
        break
      }
    }
  }

  onUnmounted(() => {
    registeredElements.value.forEach((item) => {
      ForesightManager.instance.unregister(item.element)
    })
    registeredElements.value.clear()
  })

  return { register, unregister }
}
