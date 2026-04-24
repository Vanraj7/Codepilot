import React from 'react'

const ExplanationDisplay = ({ result, loading, error }) => {
  if (loading) {
    return (
      <div className="results-section">
        <div className="results-header">
          <h2 className="results-title">Analysis in Progress</h2>
        </div>
        <div className="results-content">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Parsing syntax, detecting patterns & generating insights...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="results-section">
        <div className="results-header">
          <h2 className="results-title">Analysis Error</h2>
        </div>
        <div className="results-content">
          <div className="error-message">
            <span>⚠</span>
            {error}
          </div>
        </div>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="results-section">
        <div className="results-header">
          <h2 className="results-title">Analysis Results</h2>
        </div>
        <div className="results-content">
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h3>Ready to Analyze</h3>
            <p>Enter your code above and click "Analyze Code" to get detailed insights</p>
          </div>
        </div>
      </div>
    )
  }

  const { language, analysis, summary } = result

  return (
    <div className="results-section">
      <div className="results-header">
        <h2 className="results-title">Analysis Results</h2>
      </div>
      
      <div className="results-content">
        {/* Language Info */}
        <div className="language-info" style={{ '--lang-bg': language.bgColor }}>
          <div className="language-icon" style={{ backgroundColor: language.color }}>
            {language.icon}
          </div>
          <div className="language-details">
            <h3>{language.name}</h3>
            <p>{language.description}</p>
          </div>
        </div>

        {/* Summary */}
        <div className="analysis-section">
          <h4 className="section-title">Summary</h4>
          <p className="text-body">{summary}</p>
        </div>

        {/* Metrics */}
        <div className="analysis-section">
          <h4 className="section-title">Code Metrics</h4>
          <div className="metrics-grid">
            <div className="metric-card">
              <span className="metric-value">{analysis.metrics.lines}</span>
              <div className="metric-label">Lines</div>
            </div>
            <div className="metric-card">
              <span className="metric-value">{analysis.metrics.characters}</span>
              <div className="metric-label">Characters</div>
            </div>
            <div className="metric-card">
              <span className="metric-value">{analysis.metrics.words}</span>
              <div className="metric-label">Words</div>
            </div>
            <div className="metric-card">
              <span className="metric-value">{analysis.complexity}</span>
              <div className="metric-label">Complexity</div>
            </div>
          </div>
        </div>

        {/* Code Explanation */}
        <div className="analysis-section">
          <h4 className="section-title">Line-by-Line Breakdown</h4>
          <div className="explanation-list">
            {analysis.explanation.map((item, idx) => (
              <div key={idx} className="explanation-item">
                <span className="line-number">L{item.line}</span>
                <code className="line-code">{item.code}</code>
                <span className="line-desc">{item.description}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Predictive Output */}
        <div className="analysis-section">
          <h4 className="section-title">Predictive Output</h4>
          <div className="prediction-box">
            <div className="prediction-icon">▶</div>
            <p>{analysis.prediction}</p>
            <small className="prediction-note">* Prediction based on static pattern analysis. Actual runtime behavior may vary with environment & inputs.</small>
          </div>
        </div>

        {/* Features Detected */}
        {analysis.features.length > 0 && (
          <div className="analysis-section">
            <h4 className="section-title">Features Detected</h4>
            <div className="feature-list">
              {analysis.features.map((feature, index) => (
                <span key={index} className="feature-tag">{feature}</span>
              ))}
            </div>
          </div>
        )}

        {/* Optimizations */}
        <div className="analysis-section">
          <h4 className="section-title">Optimization Suggestions</h4>
          <ul className="optimization-list">
            {analysis.optimizations.map((opt, index) => (
              <li key={index} className="optimization-item">
                <span className="opt-icon">⚡</span>
                {opt}
              </li>
            ))}
          </ul>
        </div>

        {/* Alternative Languages */}
        <div className="analysis-section">
          <h4 className="section-title">Alternative Language Recommendations</h4>
          <div className="alternatives-grid">
            {analysis.alternatives.map((alt, index) => (
              <div key={index} className="alternative-card">
                <div className="alt-header">
                  <h5>{alt.lang}</h5>
                  <span className="alt-badge">Alternative</span>
                </div>
                <p className="alt-why">{alt.why}</p>
                {alt.snippet && (
                  <pre className="code-snippet"><code>{alt.snippet}</code></pre>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Existing Recommendations */}
        {analysis.suggestions.length > 0 && (
          <div className="analysis-section">
            <h4 className="section-title">General Recommendations</h4>
            <ul className="suggestion-list">
              {analysis.suggestions.map((suggestion, index) => (
                <li key={index}>{suggestion}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default ExplanationDisplay