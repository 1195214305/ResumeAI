import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FileText,
  Sparkles,
  CheckCircle,
  Target,
  Zap,
  Shield,
  ArrowRight,
  FileUp,
  Settings,
  Key,
  Globe,
  Server,
  Database
} from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import { useAppStore } from '../store/useAppStore'
import ApiKeyModal from '../components/ApiKeyModal'

const HomePage = () => {
  const navigate = useNavigate()
  const { setResumeText, setResumeFile, setTargetJob, apiKey } = useAppStore()
  const [showApiKeyModal, setShowApiKeyModal] = useState(false)
  const [targetJobInput, setTargetJobInput] = useState('')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [resumeContent, setResumeContent] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return

    setIsProcessing(true)
    setUploadedFile(file)

    try {
      // 简单处理：读取文本文件
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        const text = await file.text()
        setResumeContent(text)
      } else {
        // 对于 PDF 和 Word，提示用户粘贴文本
        setResumeContent('')
      }
    } catch (error) {
      console.error('Error reading file:', error)
    } finally {
      setIsProcessing(false)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1
  })

  const handleAnalyze = () => {
    if (!resumeContent.trim()) {
      alert('请先上传简历或粘贴简历内容')
      return
    }
    setResumeText(resumeContent)
    setResumeFile(uploadedFile)
    setTargetJob(targetJobInput)
    navigate('/analyze')
  }

  const features = [
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: 'AI 智能分析',
      description: '基于通义千问大模型，深度分析简历内容，发现潜在问题'
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: 'ATS 兼容检查',
      description: '检测简历是否能通过企业招聘系统的自动筛选'
    },
    {
      icon: <CheckCircle className="w-6 h-6" />,
      title: '专业优化建议',
      description: '针对每个问题提供具体的修改建议和示例'
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: '秒级响应',
      description: '边缘计算加速，全球任意位置都能快速获得分析结果'
    }
  ]

  const techStack = [
    { icon: <Globe className="w-5 h-5" />, label: 'ESA Pages', desc: '全球CDN加速' },
    { icon: <Server className="w-5 h-5" />, label: '边缘函数', desc: '毫秒级响应' },
    { icon: <Database className="w-5 h-5" />, label: '边缘KV', desc: '数据临时存储' },
    { icon: <Shield className="w-5 h-5" />, label: '数据安全', desc: '不落盘存储' }
  ]

  return (
    <div className="min-h-screen gradient-bg">
      {/* 背景网格 */}
      <div className="fixed inset-0 grid-bg pointer-events-none" />

      {/* 导航栏 */}
      <header className="relative z-10 px-6 py-4 border-b border-dark-200/50 bg-white/80 backdrop-blur-sm">
        <nav className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold text-dark-900">ResumeAI</span>
              <span className="text-dark-400 text-sm ml-2">智能简历优化器</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowApiKeyModal(true)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                apiKey
                  ? 'bg-success-50 text-success-600 hover:bg-success-100'
                  : 'bg-warning-50 text-warning-600 hover:bg-warning-100'
              }`}
            >
              <Key className="w-4 h-4" />
              <span className="hidden sm:inline">{apiKey ? 'AI已配置' : '配置API'}</span>
            </button>
            <button
              onClick={() => setShowApiKeyModal(true)}
              className="p-2 text-dark-400 hover:text-dark-600 hover:bg-dark-100 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </nav>
      </header>

      {/* 主内容 */}
      <main className="relative z-10 px-6 py-16">
        <div className="max-w-6xl mx-auto">
          {/* Hero */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 text-primary-600 text-sm mb-6"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI 驱动的简历优化工具</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-bold text-dark-900 mb-6"
            >
              让你的简历<span className="text-primary-600">脱颖而出</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-dark-500 mb-8"
            >
              上传简历，AI 自动分析问题并提供专业优化建议
              <br />
              支持 ATS 兼容性检查，提高简历通过率
            </motion.p>
          </div>

          {/* 上传区域 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="max-w-2xl mx-auto mb-16"
          >
            <div className="card p-8">
              {/* 文件上传 */}
              <div
                {...getRootProps()}
                className={`upload-zone cursor-pointer mb-6 ${
                  isDragActive ? 'dragging border-primary-500 bg-primary-50' : 'border-dark-200 hover:border-primary-300 hover:bg-primary-50/50'
                }`}
              >
                <input {...getInputProps()} />
                {isProcessing ? (
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4" />
                    <p className="text-dark-500">正在处理文件...</p>
                  </div>
                ) : uploadedFile ? (
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-xl bg-success-50 flex items-center justify-center mb-4">
                      <CheckCircle className="w-8 h-8 text-success-500" />
                    </div>
                    <p className="text-dark-900 font-medium mb-1">{uploadedFile.name}</p>
                    <p className="text-dark-400 text-sm">点击或拖拽更换文件</p>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-xl bg-primary-50 flex items-center justify-center mx-auto mb-4">
                      <FileUp className={`w-8 h-8 ${isDragActive ? 'text-primary-600' : 'text-primary-400'}`} />
                    </div>
                    <p className="text-dark-900 font-medium mb-1">
                      {isDragActive ? '释放文件以上传' : '拖拽简历文件到此处'}
                    </p>
                    <p className="text-dark-400 text-sm">或点击选择文件（支持 TXT、PDF、Word）</p>
                  </>
                )}
              </div>

              {/* 简历内容输入 */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-dark-700 mb-2">
                  简历内容 <span className="text-dark-400 font-normal">（可直接粘贴）</span>
                </label>
                <textarea
                  value={resumeContent}
                  onChange={(e) => setResumeContent(e.target.value)}
                  placeholder="粘贴你的简历内容...&#10;&#10;包括：个人信息、教育背景、工作经历、项目经验、技能特长等"
                  className="input-field h-48 resize-none"
                />
              </div>

              {/* 目标职位 */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-dark-700 mb-2">
                  目标职位 <span className="text-dark-400 font-normal">（可选，用于针对性优化）</span>
                </label>
                <input
                  type="text"
                  value={targetJobInput}
                  onChange={(e) => setTargetJobInput(e.target.value)}
                  placeholder="例如：前端开发工程师、产品经理、数据分析师"
                  className="input-field"
                />
              </div>

              {/* API 配置提示 */}
              {!apiKey && (
                <div className="mb-6 p-4 rounded-lg bg-warning-50 border border-warning-200">
                  <div className="flex items-start gap-3">
                    <Key className="w-5 h-5 text-warning-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-warning-700 font-medium">请先配置 API 密钥</p>
                      <p className="text-warning-600 text-sm mt-1">
                        需要配置通义千问 API 密钥才能使用 AI 分析功能
                        <button
                          onClick={() => setShowApiKeyModal(true)}
                          className="text-primary-600 hover:underline ml-1"
                        >
                          立即配置
                        </button>
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* 分析按钮 */}
              <button
                onClick={handleAnalyze}
                disabled={!resumeContent.trim()}
                className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-5 h-5" />
                开始 AI 分析
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>

          {/* 功能特性 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-16"
          >
            <h2 className="section-title text-center mb-8">核心功能</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <div key={index} className="card-hover p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center mb-4 text-primary-600">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-dark-900 mb-2">{feature.title}</h3>
                  <p className="text-dark-500 text-sm">{feature.description}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* 技术架构 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-16"
          >
            <h2 className="section-title text-center mb-8">技术架构</h2>
            <div className="max-w-3xl mx-auto">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {techStack.map((tech, index) => (
                  <div key={index} className="card p-4 text-center">
                    <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center mx-auto mb-3 text-primary-600">
                      {tech.icon}
                    </div>
                    <div className="font-medium text-dark-900 text-sm mb-1">{tech.label}</div>
                    <div className="text-dark-400 text-xs">{tech.desc}</div>
                  </div>
                ))}
              </div>

              {/* 架构流程 */}
              <div className="flex items-center justify-center gap-2 flex-wrap text-sm">
                <span className="px-3 py-1.5 rounded bg-dark-100 text-dark-600">用户浏览器</span>
                <ArrowRight className="w-4 h-4 text-dark-300" />
                <span className="px-3 py-1.5 rounded bg-primary-100 text-primary-600">ESA CDN</span>
                <ArrowRight className="w-4 h-4 text-dark-300" />
                <span className="px-3 py-1.5 rounded bg-primary-100 text-primary-600">边缘函数</span>
                <ArrowRight className="w-4 h-4 text-dark-300" />
                <span className="px-3 py-1.5 rounded bg-success-100 text-success-600">通义千问</span>
              </div>
            </div>
          </motion.div>

          {/* 使用说明 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <h2 className="section-title text-center mb-8">使用说明</h2>
            <div className="max-w-3xl mx-auto grid md:grid-cols-3 gap-6">
              {[
                { step: '01', title: '上传简历', desc: '支持 TXT、PDF、Word 格式，或直接粘贴内容' },
                { step: '02', title: 'AI 分析', desc: 'AI 自动分析简历问题，检查 ATS 兼容性' },
                { step: '03', title: '获取建议', desc: '获得详细的优化建议和修改示例' }
              ].map((item, index) => (
                <div key={index} className="text-center">
                  <div className="text-5xl font-bold text-dark-100 mb-4">{item.step}</div>
                  <h3 className="text-lg font-semibold text-dark-900 mb-2">{item.title}</h3>
                  <p className="text-dark-500 text-sm">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-dark-200 py-8 px-6 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-dark-500 text-sm">
            <FileText className="w-4 h-4" />
            <span>ResumeAI - AI智能简历优化器</span>
          </div>
          <div className="text-dark-400 text-sm">
            由<a href="https://www.aliyun.com/product/esa" className="text-primary-600 hover:underline mx-1">阿里云ESA</a>提供支持
          </div>
        </div>
      </footer>

      {/* API Key Modal */}
      <ApiKeyModal
        isOpen={showApiKeyModal}
        onClose={() => setShowApiKeyModal(false)}
      />
    </div>
  )
}

export default HomePage
