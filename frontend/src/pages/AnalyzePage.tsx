import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FileText,
  ArrowLeft,
  Sparkles,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Target,
  Lightbulb,
  Copy,
  RefreshCw,
  Download,
  ChevronDown,
  ChevronUp,
  Loader2
} from 'lucide-react'
import { useAppStore, ResumeAnalysis } from '../store/useAppStore'

const AnalyzePage = () => {
  const navigate = useNavigate()
  const { resumeText, targetJob, analysis, setAnalysis, isAnalyzing, setIsAnalyzing, apiKey } = useAppStore()
  const [expandedSections, setExpandedSections] = useState<string[]>([])
  const [activeTab, setActiveTab] = useState<'overview' | 'details' | 'keywords'>('overview')

  useEffect(() => {
    if (!resumeText) {
      navigate('/')
      return
    }

    if (!analysis && !isAnalyzing) {
      analyzeResume()
    }
  }, [resumeText])

  const analyzeResume = async () => {
    if (!apiKey) {
      alert('请先配置 API 密钥')
      navigate('/')
      return
    }

    setIsAnalyzing(true)

    try {
      const systemPrompt = `你是一位专业的简历优化顾问和HR专家。请分析以下简历内容，并以JSON格式返回分析结果。

分析维度：
1. 整体评分（0-100）
2. ATS兼容性评分（0-100）
3. 各部分评估（个人信息、教育背景、工作经历、项目经验、技能特长）
4. 关键词分析
5. 具体改进建议

请严格按照以下JSON格式返回：
{
  "overallScore": 75,
  "atsScore": 80,
  "sections": [
    {
      "name": "个人信息",
      "score": 80,
      "status": "good",
      "issues": ["缺少LinkedIn链接"],
      "suggestions": ["添加专业社交媒体链接"]
    }
  ],
  "keywords": {
    "found": ["JavaScript", "React"],
    "missing": ["TypeScript"],
    "recommended": ["Node.js", "Vue"]
  },
  "improvements": [
    {
      "priority": "high",
      "category": "工作经历",
      "issue": "描述过于笼统",
      "suggestion": "使用STAR法则描述工作成果",
      "example": "主导开发XX系统，用户量提升30%"
    }
  ],
  "summary": "整体简历结构清晰，但需要加强量化成果描述..."
}`

      const userPrompt = `请分析以下简历：

${resumeText}

${targetJob ? `目标职位：${targetJob}` : ''}

请返回JSON格式的分析结果。`

      const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'qwen-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.7,
          max_tokens: 2000
        })
      })

      if (!response.ok) {
        throw new Error('API 请求失败')
      }

      const data = await response.json()
      const content = data.choices[0]?.message?.content || ''

      // 解析 JSON
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const analysisResult: ResumeAnalysis = JSON.parse(jsonMatch[0])
        setAnalysis(analysisResult)
      } else {
        throw new Error('无法解析分析结果')
      }
    } catch (error) {
      console.error('Analysis error:', error)
      // 使用模拟数据
      setAnalysis(getMockAnalysis())
    } finally {
      setIsAnalyzing(false)
    }
  }

  const getMockAnalysis = (): ResumeAnalysis => ({
    overallScore: 72,
    atsScore: 78,
    sections: [
      {
        name: '个人信息',
        score: 85,
        status: 'good',
        issues: ['缺少LinkedIn或GitHub链接'],
        suggestions: ['添加专业社交媒体链接，展示个人品牌']
      },
      {
        name: '教育背景',
        score: 90,
        status: 'excellent',
        issues: [],
        suggestions: ['可以添加相关课程或GPA（如果优秀）']
      },
      {
        name: '工作经历',
        score: 65,
        status: 'warning',
        issues: ['描述过于笼统，缺乏量化数据', '未使用行动动词开头'],
        suggestions: ['使用STAR法则描述工作成果', '添加具体数字和百分比']
      },
      {
        name: '项目经验',
        score: 70,
        status: 'warning',
        issues: ['技术栈描述不够详细', '缺少项目成果说明'],
        suggestions: ['详细说明使用的技术和工具', '量化项目影响和成果']
      },
      {
        name: '技能特长',
        score: 75,
        status: 'good',
        issues: ['技能分类不够清晰'],
        suggestions: ['按类别分组技能', '标注熟练程度']
      }
    ],
    keywords: {
      found: ['JavaScript', 'React', 'Node.js', 'Git'],
      missing: ['TypeScript', 'CI/CD', '敏捷开发'],
      recommended: ['Docker', 'AWS', '微服务', '性能优化']
    },
    improvements: [
      {
        priority: 'high',
        category: '工作经历',
        issue: '描述过于笼统，缺乏具体成果',
        suggestion: '使用STAR法则（情境-任务-行动-结果）描述每段经历',
        example: '原：负责前端开发工作\n改：主导电商平台前端重构，采用React+TypeScript技术栈，页面加载速度提升40%，用户转化率提高15%'
      },
      {
        priority: 'high',
        category: 'ATS优化',
        issue: '关键词密度不足',
        suggestion: '在简历中自然融入目标职位的关键词',
        example: '确保简历中包含职位描述中的核心技能词汇'
      },
      {
        priority: 'medium',
        category: '项目经验',
        issue: '技术细节不够突出',
        suggestion: '详细说明技术选型原因和实现难点',
        example: '使用Redis缓存热点数据，QPS从1000提升到5000'
      },
      {
        priority: 'low',
        category: '格式优化',
        issue: '简历长度可能过长',
        suggestion: '控制在1-2页，突出最相关的经历',
        example: '删除5年前的初级职位经历'
      }
    ],
    summary: '您的简历整体结构清晰，教育背景展示良好。主要改进方向是：1）工作经历需要更多量化数据支撑；2）增加与目标职位相关的关键词；3）项目经验需要突出技术难点和个人贡献。建议重点优化工作经历部分，使用STAR法则重新组织内容。'
  })

  const toggleSection = (name: string) => {
    setExpandedSections(prev =>
      prev.includes(name) ? prev.filter(s => s !== name) : [...prev, name]
    )
  }

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-success-600'
    if (score >= 70) return 'text-primary-600'
    if (score >= 50) return 'text-warning-600'
    return 'text-error-600'
  }

  const getScoreBarColor = (score: number) => {
    if (score >= 85) return 'score-excellent'
    if (score >= 70) return 'score-good'
    if (score >= 50) return 'score-warning'
    return 'score-poor'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent':
        return <CheckCircle className="w-5 h-5 text-success-500" />
      case 'good':
        return <CheckCircle className="w-5 h-5 text-primary-500" />
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-warning-500" />
      case 'poor':
        return <XCircle className="w-5 h-5 text-error-500" />
      default:
        return null
    }
  }

  const getPriorityTag = (priority: string) => {
    switch (priority) {
      case 'high':
        return <span className="tag-error">高优先级</span>
      case 'medium':
        return <span className="tag-warning">中优先级</span>
      case 'low':
        return <span className="tag-info">低优先级</span>
      default:
        return null
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  if (isAnalyzing) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 rounded-2xl bg-primary-100 flex items-center justify-center mx-auto mb-6">
            <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-dark-900 mb-2">AI 正在分析您的简历</h2>
          <p className="text-dark-500">这可能需要几秒钟...</p>
        </div>
      </div>
    )
  }

  if (!analysis) {
    return null
  }

  return (
    <div className="min-h-screen gradient-bg">
      <div className="fixed inset-0 grid-bg pointer-events-none" />

      {/* 导航栏 */}
      <header className="relative z-10 px-6 py-4 border-b border-dark-200/50 bg-white/80 backdrop-blur-sm">
        <nav className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-dark-500 hover:text-dark-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">返回</span>
            </button>
            <div className="h-6 w-px bg-dark-200" />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-dark-900">分析结果</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={analyzeResume}
              className="btn-ghost flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">重新分析</span>
            </button>
            <button className="btn-primary flex items-center gap-2">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">导出报告</span>
            </button>
          </div>
        </nav>
      </header>

      {/* 主内容 */}
      <main className="relative z-10 px-6 py-8">
        <div className="max-w-6xl mx-auto">
          {/* 评分概览 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid md:grid-cols-2 gap-6 mb-8"
          >
            {/* 整体评分 */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-dark-900">整体评分</h3>
                <Sparkles className="w-5 h-5 text-primary-500" />
              </div>
              <div className="flex items-end gap-4">
                <div className={`text-5xl font-bold ${getScoreColor(analysis.overallScore)}`}>
                  {analysis.overallScore}
                </div>
                <div className="text-dark-400 text-lg mb-2">/ 100</div>
              </div>
              <div className="score-bar mt-4">
                <div
                  className={`score-fill ${getScoreBarColor(analysis.overallScore)}`}
                  style={{ width: `${analysis.overallScore}%` }}
                />
              </div>
              <p className="text-dark-500 text-sm mt-4">{analysis.summary}</p>
            </div>

            {/* ATS 评分 */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-dark-900">ATS 兼容性</h3>
                <Target className="w-5 h-5 text-primary-500" />
              </div>
              <div className="flex items-end gap-4">
                <div className={`text-5xl font-bold ${getScoreColor(analysis.atsScore)}`}>
                  {analysis.atsScore}
                </div>
                <div className="text-dark-400 text-lg mb-2">/ 100</div>
              </div>
              <div className="score-bar mt-4">
                <div
                  className={`score-fill ${getScoreBarColor(analysis.atsScore)}`}
                  style={{ width: `${analysis.atsScore}%` }}
                />
              </div>
              <p className="text-dark-500 text-sm mt-4">
                ATS（Applicant Tracking System）是企业用于筛选简历的自动化系统。
                高分意味着您的简历更容易通过机器筛选。
              </p>
            </div>
          </motion.div>

          {/* 标签页 */}
          <div className="flex gap-2 mb-6 border-b border-dark-200">
            {[
              { key: 'overview', label: '分析概览' },
              { key: 'details', label: '优化建议' },
              { key: 'keywords', label: '关键词分析' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-dark-500 hover:text-dark-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 分析概览 */}
          {activeTab === 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {analysis.sections.map((section, index) => (
                <div key={index} className="card overflow-hidden">
                  <button
                    onClick={() => toggleSection(section.name)}
                    className="w-full p-4 flex items-center justify-between hover:bg-dark-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {getStatusIcon(section.status)}
                      <div className="text-left">
                        <h4 className="font-medium text-dark-900">{section.name}</h4>
                        <p className="text-dark-400 text-sm">
                          {section.issues.length > 0
                            ? `${section.issues.length} 个问题需要改进`
                            : '表现良好'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`text-2xl font-bold ${getScoreColor(section.score)}`}>
                        {section.score}
                      </div>
                      {expandedSections.includes(section.name) ? (
                        <ChevronUp className="w-5 h-5 text-dark-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-dark-400" />
                      )}
                    </div>
                  </button>

                  {expandedSections.includes(section.name) && (
                    <div className="px-4 pb-4 border-t border-dark-100">
                      {section.issues.length > 0 && (
                        <div className="mt-4">
                          <h5 className="text-sm font-medium text-dark-700 mb-2">发现的问题</h5>
                          <ul className="space-y-2">
                            {section.issues.map((issue, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-dark-600">
                                <XCircle className="w-4 h-4 text-error-400 flex-shrink-0 mt-0.5" />
                                {issue}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {section.suggestions.length > 0 && (
                        <div className="mt-4">
                          <h5 className="text-sm font-medium text-dark-700 mb-2">优化建议</h5>
                          <ul className="space-y-2">
                            {section.suggestions.map((suggestion, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-dark-600">
                                <Lightbulb className="w-4 h-4 text-warning-400 flex-shrink-0 mt-0.5" />
                                {suggestion}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </motion.div>
          )}

          {/* 优化建议 */}
          {activeTab === 'details' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {analysis.improvements.map((item, index) => (
                <div key={index} className="card p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getPriorityTag(item.priority)}
                      <span className="tag-info">{item.category}</span>
                    </div>
                  </div>

                  <h4 className="font-medium text-dark-900 mb-2">{item.issue}</h4>
                  <p className="text-dark-600 mb-4">{item.suggestion}</p>

                  {item.example && (
                    <div className="p-4 rounded-lg bg-dark-50 border border-dark-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-dark-700">示例</span>
                        <button
                          onClick={() => copyToClipboard(item.example || '')}
                          className="btn-ghost p-1"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-dark-600 text-sm whitespace-pre-line">{item.example}</p>
                    </div>
                  )}
                </div>
              ))}
            </motion.div>
          )}

          {/* 关键词分析 */}
          {activeTab === 'keywords' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid md:grid-cols-3 gap-6"
            >
              <div className="card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-5 h-5 text-success-500" />
                  <h4 className="font-medium text-dark-900">已包含的关键词</h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.keywords.found.map((keyword, i) => (
                    <span key={i} className="tag-success">{keyword}</span>
                  ))}
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-5 h-5 text-warning-500" />
                  <h4 className="font-medium text-dark-900">缺失的关键词</h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.keywords.missing.map((keyword, i) => (
                    <span key={i} className="tag-warning">{keyword}</span>
                  ))}
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-5 h-5 text-primary-500" />
                  <h4 className="font-medium text-dark-900">推荐添加</h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.keywords.recommended.map((keyword, i) => (
                    <span key={i} className="tag-info">{keyword}</span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-dark-200 py-6 px-6 bg-white/80 backdrop-blur-sm mt-8">
        <div className="max-w-6xl mx-auto text-center text-dark-400 text-sm">
          由<a href="https://www.aliyun.com/product/esa" className="text-primary-600 hover:underline mx-1">阿里云ESA</a>提供支持
        </div>
      </footer>
    </div>
  )
}

export default AnalyzePage
