'use client'

import React from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

interface MallErrorBoundaryProps {
  children: React.ReactNode
  fallbackTitle?: string
  onReset?: () => void
}

interface MallErrorBoundaryState {
  hasError: boolean
  message: string
}

export class MallErrorBoundary extends React.Component<
  MallErrorBoundaryProps,
  MallErrorBoundaryState
> {
  constructor(props: MallErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error: Error): MallErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected visual rendering error occurred.',
    }
  }

  componentDidCatch(error: Error) {
    console.error('Aurelia Mall View ErrorBoundary caught:', error)
  }

  handleRecover = () => {
    this.setState({ hasError: false, message: '' })
    this.props.onReset?.()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full min-h-[360px] flex flex-col items-center justify-center p-8 bg-[#09080d] border border-[#c5a059]/30 rounded-2xl text-center">
          <div className="w-12 h-12 rounded-full bg-[#c5a059]/10 border border-[#c5a059]/40 flex items-center justify-center mb-4">
            <AlertTriangle className="h-5 w-5 text-[#c5a059]" />
          </div>
          <h3 className="font-serif text-xl text-[#fbf8f3] mb-2">
            {this.props.fallbackTitle || 'Interactive View Interrupted'}
          </h3>
          <p className="text-xs text-white/60 max-w-md mb-5 leading-relaxed">
            {this.state.message}
          </p>
          <button
            onClick={this.handleRecover}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-[#0a0a0c] text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restore View</span>
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

