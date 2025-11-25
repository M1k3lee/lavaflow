'use client'

import { useState } from 'react'

interface CodePreviewProps {
  code: Record<string, string>
}

export function CodePreview({ code }: CodePreviewProps) {
  const [selectedFile, setSelectedFile] = useState<string>(
    Object.keys(code)[0]
  )

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-6 mb-6">
      <h3 className="text-xl font-semibold text-white mb-4">Code Preview</h3>
      <div className="flex space-x-2 mb-4 overflow-x-auto">
        {Object.keys(code).map((filename) => (
          <button
            key={filename}
            onClick={() => setSelectedFile(filename)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              selectedFile === filename
                ? 'bg-orange-600 text-white'
                : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
            }`}
          >
            {filename}
          </button>
        ))}
      </div>
      <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
        <pre className="text-sm text-gray-300 font-mono">
          <code>{code[selectedFile] || 'No code available'}</code>
        </pre>
      </div>
    </div>
  )
}



