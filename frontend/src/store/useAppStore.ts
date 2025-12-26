import { create } from 'zustand'

export interface ResumeAnalysis {
  overallScore: number
  atsScore: number
  sections: {
    name: string
    score: number
    status: 'excellent' | 'good' | 'warning' | 'poor'
    issues: string[]
    suggestions: string[]
  }[]
  keywords: {
    found: string[]
    missing: string[]
    recommended: string[]
  }
  improvements: {
    priority: 'high' | 'medium' | 'low'
    category: string
    issue: string
    suggestion: string
    example?: string
  }[]
  summary: string
}

interface AppState {
  resumeText: string
  resumeFile: File | null
  targetJob: string
  analysis: ResumeAnalysis | null
  isAnalyzing: boolean
  apiKey: string
  setResumeText: (text: string) => void
  setResumeFile: (file: File | null) => void
  setTargetJob: (job: string) => void
  setAnalysis: (analysis: ResumeAnalysis | null) => void
  setIsAnalyzing: (isAnalyzing: boolean) => void
  setApiKey: (key: string) => void
  reset: () => void
}

export const useAppStore = create<AppState>((set) => ({
  resumeText: '',
  resumeFile: null,
  targetJob: '',
  analysis: null,
  isAnalyzing: false,
  apiKey: localStorage.getItem('resumeAiApiKey') || '',
  setResumeText: (text) => set({ resumeText: text }),
  setResumeFile: (file) => set({ resumeFile: file }),
  setTargetJob: (job) => set({ targetJob: job }),
  setAnalysis: (analysis) => set({ analysis }),
  setIsAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
  setApiKey: (key) => {
    localStorage.setItem('resumeAiApiKey', key)
    set({ apiKey: key })
  },
  reset: () => set({
    resumeText: '',
    resumeFile: null,
    targetJob: '',
    analysis: null,
    isAnalyzing: false
  })
}))
