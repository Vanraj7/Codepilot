import React from 'react'

const CodeInput = ({ code, setCode, detectedLang, onAnalyze, onClear, loading }) => {
  const langInfo = detectedLang ? getLanguageInfo(detectedLang) : null

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const start = e.target.selectionStart
      const end = e.target.selectionEnd
      setCode(code.substring(0, start) + '  ' + code.substring(end))
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2
      }, 0)
    }
    
    // Ctrl/Cmd + Enter to analyze
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      onAnalyze()
    }
  }

  return (
    <div className="code-section">
      <div className="code-header">
        <div>
          {langInfo ? (
            <div className="language-badge" style={{ backgroundColor: langInfo.bgColor, color: langInfo.color }}>
              <span className="language-badge-icon" style={{ backgroundColor: langInfo.color, color: '#fff' }}>
                {langInfo.icon}
              </span>
              {langInfo.name}
            </div>
          ) : (
            <span className="text-muted">Start typing to detect language...</span>
          )}
        </div>
        <div className="code-actions">
          <button 
            className="btn btn-secondary" 
            onClick={onClear}
            disabled={!code && !loading}
          >
            Clear
          </button>
          <button 
            className="btn btn-primary" 
            onClick={onAnalyze}
            disabled={loading || !code.trim()}
          >
            {loading ? 'Analyzing...' : 'Analyze Code'}
          </button>
        </div>
      </div>
      
      <div className="editor-container">
        <textarea
          className="code-editor"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="// Paste your code here or start typing...&#10;// Supports JavaScript, Python, CSS, and React&#10;// Press Ctrl+Enter to analyze"
          spellCheck="false"
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
        />
      </div>
    </div>
  )
}

function getLanguageInfo(lang) {
  const languages = {
    javascript: { name: 'JavaScript', icon: 'JS', color: '#f7df1e', bgColor: 'rgba(247, 223, 30, 0.1)' },
    python: { name: 'Python', icon: 'PY', color: '#3776ab', bgColor: 'rgba(55, 118, 171, 0.1)' },
    css: { name: 'CSS', icon: 'CSS', color: '#264de4', bgColor: 'rgba(38, 77, 228, 0.1)' },
    react: { name: 'React', icon: '⚛', color: '#61dafb', bgColor: 'rgba(97, 218, 251, 0.1)' },
    plaintext: { name: 'Plain Text', icon: 'TXT', color: '#6b7280', bgColor: 'rgba(107, 114, 128, 0.1)' }
  }
  return languages[lang] || languages.plaintext
}

export default CodeInput