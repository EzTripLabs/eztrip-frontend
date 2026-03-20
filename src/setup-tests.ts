import '@testing-library/jest-dom'
import { vi } from 'vitest'

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock

globalThis.matchMedia = vi.fn().mockImplementation((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: vi.fn(), // deprecated
  removeListener: vi.fn(), // deprecated
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
}))

Object.defineProperty(HTMLElement.prototype, 'setPointerCapture', {
  value: () => {},
})

Object.defineProperty(HTMLElement.prototype, 'releasePointerCapture', {
  value: () => {},
})

Object.defineProperty(HTMLElement.prototype, 'hasPointerCapture', {
  value: () => false,
})

Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
  configurable: true,
  value: vi.fn(),
})

Object.defineProperty(window, 'getComputedStyle', {
  value: () => ({
    transform: 'translateY(0px)',
    getPropertyValue: () => '',
    setProperty: () => {},
    removeProperty: () => '',
  }),
})
