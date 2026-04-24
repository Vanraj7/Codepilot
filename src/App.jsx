import React, { useState, useEffect } from 'react'
import './App.css'
import CodeInput from './components/CodeInput'
import ExplanationDisplay from './components/ExplanationDisplay'

// Auto-detect programming language based on code patterns
const detectLanguage = (code) => {
  if (!code || code.trim().length === 0) return null

  const patterns = {
    javascript: {
      score: 0,
      indicators: [
        { pattern: /const\s+\w+\s*=/, weight: 3 },
        { pattern: /let\s+\w+\s*=/, weight: 3 },
        { pattern: /function\s*\w*\s*\(/, weight: 2 },
        { pattern: /=>\s*{?/, weight: 2 },
        { pattern: /console\./, weight: 2 },
        { pattern: /import\s+.*\s+from/, weight: 3 },
        { pattern: /export\s+(default\s+)?(function|class|const)/, weight: 3 },
        { pattern: /\.then\(|\.catch\(/, weight: 2 },
        { pattern: /module\.exports/, weight: 2 },
        { pattern: /require\(/, weight: 2 },
        { pattern: /document\./, weight: 1 },
        { pattern: /window\./, weight: 1 },
        { pattern: /JSON\./, weight: 1 },
        { pattern: /Promise/, weight: 2 },
        { pattern: /async\s+function|async\s*\(/, weight: 2 },
        { pattern: /await\s+/, weight: 2 }
      ]
    },
    python: {
      score: 0,
      indicators: [
        { pattern: /def\s+\w+\s*\(/, weight: 3 },
        { pattern: /import\s+\w+/, weight: 2 },
        { pattern: /from\s+\w+\s+import/, weight: 3 },
        { pattern: /class\s+\w+/, weight: 3 },
        { pattern: /if\s+__name__\s*==\s*['"]__main__['"]/, weight: 3 },
        { pattern: /print\s*\(/, weight: 2 },
        { pattern: /\s+return\s+/, weight: 1 },
        { pattern: /:\s*$/, weight: 1 },
        { pattern: /self\./, weight: 2 },
        { pattern: /@[\w.]+/, weight: 2 },
        { pattern: /with\s+\w+/, weight: 2 },
        { pattern: /try\s*:|except\s+/, weight: 2 },
        { pattern: /for\s+\w+\s+in\s+/, weight: 1 },
        { pattern: /while\s+/, weight: 1 },
        { pattern: /lambda\s+/, weight: 2 },
        { pattern: /\[.*for.*in.*\]/, weight: 2 },
        { pattern: /True|False|None/, weight: 1 }
      ]
    },
    css: {
      score: 0,
      indicators: [
        { pattern: /[\w.-]+\s*{[^}]*}/, weight: 2 },
        { pattern: /display:\s*(flex|grid|block|inline)/, weight: 2 },
        { pattern: /@(media|keyframes|import)/, weight: 3 },
        { pattern: /margin:|padding:|border:/, weight: 1 },
        { pattern: /color:\s*#|rgba?\(/, weight: 1 },
        { pattern: /font-(family|size|weight):/, weight: 1 },
        { pattern: /::?(before|after|hover|focus)/, weight: 2 },
        { pattern: /var\(--/, weight: 2 },
        { pattern: /calc\(/, weight: 1 },
        { pattern: /transition:|animation:/, weight: 2 },
        { pattern: /position:\s*(relative|absolute|fixed)/, weight: 1 },
        { pattern: /width:|height:/, weight: 1 },
        { pattern: /background(-color)?:/, weight: 1 },
        { pattern: /\.(?!js|py|jsx|tsx)\w+/, weight: 1 }
      ]
    },
    react: {
      score: 0,
      indicators: [
        { pattern: /import\s+React/, weight: 3 },
        { pattern: /useState|useEffect|useContext/, weight: 3 },
        { pattern: /useMemo|useCallback|useRef/, weight: 2 },
        { pattern: /useReducer|useLayoutEffect/, weight: 2 },
        { pattern: /<\w+[^>]*>/, weight: 1 },
        { pattern: /className=/, weight: 2 },
        { pattern: /onClick=|onChange=|onSubmit=/, weight: 2 },
        { pattern: /props\./, weight: 2 },
        { pattern: /this\.state|this\.setState/, weight: 2 },
        { pattern: /render\(\)\s*{/, weight: 2 },
        { pattern: /export\s+default\s+(function|class)/, weight: 2 },
        { pattern: /<>\s*<\/>|<Fragment>/, weight: 2 },
        { pattern: /dangerouslySetInnerHTML/, weight: 2 },
        { pattern: /React\./, weight: 2 },
        { pattern: /\.jsx?$/, weight: 3 }
      ]
    }
  }

  Object.entries(patterns).forEach(([lang, data]) => {
    data.indicators.forEach(({ pattern, weight }) => {
      const matches = code.match(pattern)
      if (matches) data.score += weight * matches.length
    })
  })

  let detectedLang = null
  let highestScore = 0

  Object.entries(patterns).forEach(([lang, data]) => {
    if (data.score > highestScore) {
      highestScore = data.score
      detectedLang = lang
    }
  })

  return highestScore >= 3 ? detectedLang : 'plaintext'
}

const getLanguageInfo = (lang) => {
  const languages = {
    javascript: { name: 'JavaScript', icon: 'JS', color: '#f7df1e', bgColor: 'rgba(247, 223, 30, 0.1)', description: 'Dynamic programming language for web development' },
    python: { name: 'Python', icon: 'PY', color: '#3776ab', bgColor: 'rgba(55, 118, 171, 0.1)', description: 'High-level programming language' },
    css: { name: 'CSS', icon: 'CSS', color: '#264de4', bgColor: 'rgba(38, 77, 228, 0.1)', description: 'Styling language for web documents' },
    react: { name: 'React', icon: '⚛', color: '#61dafb', bgColor: 'rgba(97, 218, 251, 0.1)', description: 'JavaScript library for building UIs' },
    plaintext: { name: 'Plain Text', icon: 'TXT', color: '#6b7280', bgColor: 'rgba(107, 114, 128, 0.1)', description: 'Unformatted text' }
  }
  return languages[lang] || languages.plaintext
}

// Enhanced analysis with explanation, prediction, optimization & alternatives
const analyzeCode = (code, lang) => {
  const analysis = {
    features: [],
    complexity: 'Low',
    metrics: { lines: 0, characters: 0, words: 0 },
    suggestions: [],
    explanation: [],
    prediction: '',
    optimizations: [],
    alternatives: []
  }

  // Metrics
  analysis.metrics.lines = code.split('\n').filter(l => l.trim()).length
  analysis.metrics.characters = code.length
  analysis.metrics.words = code.split(/\s+/).filter(w => w).length

  // Complexity
  if (analysis.metrics.lines > 60) analysis.complexity = 'High'
  else if (analysis.metrics.lines > 25) analysis.complexity = 'Medium'

  // Features & existing suggestions
  if (lang === 'javascript' || lang === 'react') {
    if (/const|let/.test(code)) analysis.features.push('ES6 variable declarations')
    if (/=>/.test(code)) analysis.features.push('Arrow functions')
    if (/async|await/.test(code)) analysis.features.push('Async/await patterns')
    if (/import.*from/.test(code)) analysis.features.push('ES6 modules')
    if (/\.(map|filter|reduce|forEach)/.test(code)) analysis.features.push('Array methods')
    if (/try\s*{/.test(code)) analysis.features.push('Error handling')
    if (/class\s+\w+/.test(code)) analysis.features.push('Class syntax')
    if (/\$\{/.test(code)) analysis.features.push('Template literals')
    if (/var\s+/.test(code)) analysis.suggestions.push('Replace `var` with `const`/`let` for block scoping')
    if (/eval\s*\(/.test(code)) analysis.suggestions.push('Avoid eval() for security reasons')
  } else if (lang === 'python') {
    if (/def\s+\w+/.test(code)) analysis.features.push('Function definitions')
    if (/class\s+\w+/.test(code)) analysis.features.push('Class definitions')
    if (/import|from.*import/.test(code)) analysis.features.push('Module imports')
    if (/\[.*for.*in.*\]/.test(code)) analysis.features.push('List comprehensions')
    if (/try:|except/.test(code)) analysis.features.push('Exception handling')
    if (/with\s+/.test(code)) analysis.features.push('Context managers')
    if (/lambda/.test(code)) analysis.features.push('Lambda functions')
    if (/except\s*:/.test(code)) analysis.suggestions.push('Specify exception type instead of bare except')
    if (/import\s+\*/.test(code)) analysis.suggestions.push('Avoid wildcard imports')
  } else if (lang === 'css') {
    if (/@media/.test(code)) analysis.features.push('Responsive design (media queries)')
    if (/@keyframes/.test(code)) analysis.features.push('CSS animations')
    if (/display:\s*flex/.test(code)) analysis.features.push('Flexbox layout')
    if (/display:\s*grid/.test(code)) analysis.features.push('CSS Grid layout')
    if (/transition:/.test(code)) analysis.features.push('CSS transitions')
    if (/var\(--/.test(code)) analysis.features.push('CSS custom properties')
    if (/!important/.test(code)) analysis.suggestions.push('Avoid !important - refactor specificity instead')
  } else if (lang === 'react') {
    if (/useState/.test(code)) analysis.features.push('State management (useState)')
    if (/useEffect/.test(code)) analysis.features.push('Side effects (useEffect)')
    if (/useMemo|useCallback/.test(code)) analysis.features.push('Performance optimization')
    if (/useContext/.test(code)) analysis.features.push('Context API')
    if (/className=/.test(code)) analysis.features.push('JSX styling')
    if (/onClick|onChange/.test(code)) analysis.features.push('Event handlers')
    analysis.suggestions.push('Consider adding PropTypes or TypeScript for type safety')
  }

  // NEW: Line-by-line explanation
  const lines = code.split('\n').filter(l => l.trim())
  analysis.explanation = lines.map((line, idx) => {
    const trimmed = line.trim()
    let desc = 'Executable statement'
    if (/^(\/\/|#|\/\*|\*)/.test(trimmed)) desc = 'Comment/Documentation'
    else if (/^(import|from|require)/.test(trimmed)) desc = 'Module/Dependency Import'
    else if (/^(const|let|var)\s+\w+/.test(trimmed)) desc = 'Variable Declaration'
    else if (/^(function|def)\s+\w+/.test(trimmed)) desc = 'Function Definition'
    else if (/^(class|interface)\s+\w+/.test(trimmed)) desc = 'Class/Interface Definition'
    else if (/^(if|elif|else|switch|case|when)/.test(trimmed)) desc = 'Conditional Logic'
    else if (/^(for|while|do|loop)/.test(trimmed)) desc = 'Iteration/Loop'
    else if (/^(return|yield)/.test(trimmed)) desc = 'Return/Generator'
    else if (/^(try|catch|finally|except)/.test(trimmed)) desc = 'Error Handling'
    else if (/^(console\.|print|log|debug)/.test(trimmed)) desc = 'Output/Logging'
    else if (/^(export|module\.exports)/.test(trimmed)) desc = 'Module Export'
    else if (trimmed.includes(':') && lang === 'css') desc = 'CSS Property'
    
    return { line: idx + 1, code: trimmed.substring(0, 50) + (trimmed.length > 50 ? '...' : ''), description: desc }
  })

  // NEW: Predictive Output
  if (lang === 'javascript' || lang === 'react') {
    if (/console\.log|console\.\w+/.test(code)) analysis.prediction = 'Will output values/logs to the browser console or Node.js terminal.'
    else if (/return/.test(code) && /function|=>/.test(code)) analysis.prediction = 'Will compute and return a value when invoked. No direct output unless explicitly called.'
    else if (/document\.|querySelector|getElement|addEventListener/.test(code)) analysis.prediction = 'Will interact with the DOM, updating UI elements or attaching event listeners.'
    else analysis.prediction = 'Will execute sequentially. May define structures without immediate side effects until invoked.'
  } else if (lang === 'python') {
    if (/print\(/.test(code)) analysis.prediction = 'Will print formatted output to stdout/terminal.'
    else if (/return/.test(code) && /def\s/.test(code)) analysis.prediction = 'Will execute function logic and return computed values. Silent unless called.'
    else analysis.prediction = 'Will run top-to-bottom. May define functions/classes or execute script logic directly.'
  } else if (lang === 'css') {
    analysis.prediction = 'Will apply styling rules to matching HTML elements. Purely presentational with no runtime execution.'
  } else {
    analysis.prediction = 'Will process according to standard runtime behavior.'
  }

  // NEW: Optimizations
  if (lang === 'javascript' || lang === 'react') {
    if (/for\s*\(\s*let\s+i\s*=\s*0/.test(code)) analysis.optimizations.push('Use `for...of` or array methods (`map`, `filter`) for cleaner iteration.')
    if (/\.concat\(/.test(code)) analysis.optimizations.push('Use spread operator `[...arr]` for better readability and performance.')
    if (/new\s+Array\(/.test(code)) analysis.optimizations.push('Prefer array literals `[]` over `new Array()`.')
    if (analysis.metrics.lines > 35) analysis.optimizations.push('Split into smaller, single-responsibility functions or components.')
    if (!/strict/.test(code) && analysis.metrics.lines > 10) analysis.optimizations.push('Add `"use strict"` or use ES modules for safer execution.')
  } else if (lang === 'python') {
    if (/for\s+\w+\s+in\s+range\(len\(/.test(code)) analysis.optimizations.push('Use `enumerate()` instead of `range(len())` for cleaner indexing.')
    if (/\.append\(/.test(code) && /for/.test(code)) analysis.optimizations.push('Consider list comprehensions for faster, more Pythonic code.')
    if (analysis.metrics.lines > 35) analysis.optimizations.push('Split into modules or use classes for better organization.')
  } else if (lang === 'css') {
    if (/px/g.test(code) && code.split(/px/g).length > 5) analysis.optimizations.push('Use relative units (`rem`, `%`, `vw/vh`) for better responsiveness.')
    if (!/var\(--/.test(code) && code.length > 200) analysis.optimizations.push('Define CSS custom properties for consistent theming and maintenance.')
  }
  if (analysis.optimizations.length === 0) analysis.optimizations.push('Code structure is clean. Consider adding JSDoc/docstrings for complex logic.')

  // NEW: Alternative Languages
  if (lang === 'javascript' || lang === 'react') {
    analysis.alternatives.push({
      lang: 'TypeScript',
      why: 'Adds static typing, better IDE support, and catches errors at compile time. Ideal for large-scale applications.',
      snippet: 'const greet = (name: string): string => `Hello, ${name}!`;'
    })
    analysis.alternatives.push({
      lang: 'Python',
      why: 'More concise for data processing, automation, or backend logic. Cleaner syntax for algorithms.',
      snippet: 'def greet(name: str) -> str:\n    return f"Hello, {name}!"'
    })
  } else if (lang === 'python') {
    analysis.alternatives.push({
      lang: 'JavaScript/Node.js',
      why: 'Better for web APIs, real-time apps, or full-stack development. Massive npm ecosystem.',
      snippet: 'const greet = (name) => `Hello, ${name}!`;\nconsole.log(greet("World"));'
    })
    analysis.alternatives.push({
      lang: 'Go',
      why: 'Superior performance, built-in concurrency, and simple deployment. Ideal for microservices.',
      snippet: 'func greet(name string) string {\n\treturn fmt.Sprintf("Hello, %s!", name)\n}'
    })
  } else if (lang === 'css') {
    analysis.alternatives.push({
      lang: 'Tailwind CSS',
      why: 'Utility-first approach speeds up development, reduces CSS bloat, and enforces design consistency.',
      snippet: '<div class="flex justify-center p-4 bg-blue-600 text-white rounded-lg">Content</div>'
    })
    analysis.alternatives.push({
      lang: 'Sass/SCSS',
      why: 'Adds variables, nesting, mixins, and functions for maintainable large-scale stylesheets.',
      snippet: '$primary: #3498db;\n.container {\n  padding: 2rem;\n  background: $primary;\n}'
    })
  } else {
    analysis.alternatives.push({
      lang: 'JavaScript',
      why: 'Versatile, runs everywhere, massive ecosystem. Great for rapid prototyping.',
      snippet: '// Your logic here'
    })
  }

  return analysis
}

const generateSummary = (code, lang, analysis) => {
  const summaries = {
    javascript: `This JavaScript code demonstrates ${analysis.complexity.toLowerCase()} complexity with ${analysis.features.length} key pattern${analysis.features.length !== 1 ? 's' : ''}.`,
    python: `This Python script shows ${analysis.complexity.toLowerCase()} complexity utilizing ${analysis.features.length} distinct Python feature${analysis.features.length !== 1 ? 's' : ''}.`,
    css: `This CSS stylesheet implements ${analysis.complexity.toLowerCase()} complexity with ${analysis.features.length} styling technique${analysis.features.length !== 1 ? 's' : ''}.`,
    react: `This React component exhibits ${analysis.complexity.toLowerCase()} complexity using ${analysis.features.length} React pattern${analysis.features.length !== 1 ? 's' : ''}.`,
    plaintext: 'Plain text content detected.'
  }
  return summaries[lang] || summaries.plaintext
}

const App = () => {
  const [code, setCode] = useState('')
  const [detectedLang, setDetectedLang] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (code.trim()) {
        setDetectedLang(detectLanguage(code))
      } else {
        setDetectedLang(null)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [code])

  const handleAnalyze = async () => {
    if (!code.trim()) {
      setError('Please enter some code to analyze')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      await new Promise(resolve => setTimeout(resolve, 600))
      const lang = detectLanguage(code)
      const analysis = analyzeCode(code, lang)
      setResult({
        language: getLanguageInfo(lang),
        analysis,
        summary: generateSummary(code, lang, analysis)
      })
    } catch (err) {
      setError('Analysis failed. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setCode('')
    setDetectedLang(null)
    setResult(null)
    setError(null)
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">Code Analyzer</h1>
          <p className="app-subtitle">Professional code analysis, predictions & optimization insights</p>
        </div>
      </header>

      <main className="app-main">
        <CodeInput
          code={code}
          setCode={setCode}
          detectedLang={detectedLang}
          onAnalyze={handleAnalyze}
          onClear={handleClear}
          loading={loading}
        />

        <ExplanationDisplay
          result={result}
          loading={loading}
          error={error}
        />
      </main>

      <footer className="app-footer">
        <p>Auto-detection supports JavaScript, Python, CSS, and React • Heuristic-based analysis</p>
      </footer>
    </div>
  )
}

export default App