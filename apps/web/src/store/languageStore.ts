import { create } from 'zustand'

interface LanguageStore {
  selectedCode: string
  selectedTitle: string
  setLanguage: (code: string, title: string) => void
}

export const useLanguageStore = create<LanguageStore>()((set) => ({
  selectedCode: localStorage.getItem('selectedLanguage') || 'en',
  selectedTitle: localStorage.getItem('selectedLanguageTitle') || 'english',
  setLanguage: (code, title) => {
    localStorage.setItem('selectedLanguage', code)
    localStorage.setItem('selectedLanguageTitle', title)
    set({ selectedCode: code, selectedTitle: title })
  },
}))
