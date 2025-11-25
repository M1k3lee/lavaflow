'use client'

import { Template } from '@/lib/template-generator'

interface DownloadButtonProps {
  template: Template
  code: Record<string, string>
}

export function DownloadButton({ template, code }: DownloadButtonProps) {
  const handleDownload = () => {
    // Create a zip file with all the code files
    // In a real implementation, you'd use a library like JSZip
    const dataStr = JSON.stringify(code, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${template.id}-template.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    
    // Show instructions
    alert(
      `Template files prepared! In a production version, this would download a ZIP file with:\n\n${Object.keys(code).join('\n')}\n\nFor now, you can copy the code from the preview above.`
    )
  }

  return (
    <div className="text-center">
      <button
        onClick={handleDownload}
        className="px-8 py-4 bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold rounded-lg hover:from-orange-700 hover:to-red-700 transition-all shadow-lg shadow-orange-500/50"
      >
        📥 Download Template
      </button>
      <p className="text-gray-400 text-sm mt-4">
        Download a complete project template ready to deploy
      </p>
    </div>
  )
}



