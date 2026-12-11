import { ForesightManager, type ForesightRegisterOptions } from 'js.foresight'
import { onUnmounted } from 'vue'

export function useForesight() {
  type Element = ForesightRegisterOptions['element']
  const registeredElements = new Set<Element>()

  const register = (options: Omit<ForesightRegisterOptions, 'element'> & { element: Element | null }) => {
    const { element } = options
    if (!element) return

    const registration = ForesightManager.instance.register({
      ...options,
      element,
    })

    registeredElements.add(element)
    return registration
  }

  const unregister = (element: Element) => {
    if (registeredElements.delete(element)) ForesightManager.instance.unregister(element)
  }

  onUnmounted(() => {
    for (const element of registeredElements) ForesightManager.instance.unregister(element)
    registeredElements.clear()
  })

  return { register, unregister }
}
