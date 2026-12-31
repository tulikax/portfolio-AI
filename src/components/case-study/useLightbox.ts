import { createContext, useContext } from 'react'

interface LightboxContextType {
  openLightbox: (src: string, alt: string) => void
}

export const LightboxContext = createContext<LightboxContextType>({ openLightbox: () => {} })

export function useLightbox() {
  return useContext(LightboxContext)
}
