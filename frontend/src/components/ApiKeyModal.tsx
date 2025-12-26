import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Key, ExternalLink, CheckCircle } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'

interface ApiKeyModalProps {
  isOpen: boolean
  onClose: () => void
}

const ApiKeyModal = ({ isOpen, onClose }: ApiKeyModalProps) => {
  const { apiKey, setApiKey } = useAppStore()
  const [inputKey, setInputKey] = useState(apiKey)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setApiKey(inputKey)
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      onClose()
    }, 1000)
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-900/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="card w-full max-w-md p-6"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center">
                <Key className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-dark-900">配置 API 密钥</h2>
                <p className="text-dark-400 text-sm">用于 AI 分析功能</p>
              </div>
            </div>
            <button onClick={onClose} className="btn-ghost p-2">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-2">
                通义千问 API Key
              </label>
              <input
                type="password"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
                className="input-field"
              />
            </div>

            <div className="p-4 rounded-lg bg-dark-50 border border-dark-200">
              <p className="text-dark-600 text-sm mb-2">如何获取 API Key？</p>
              <ol className="text-dark-500 text-sm space-y-1 list-decimal list-inside">
                <li>访问阿里云百炼平台</li>
                <li>注册/登录账号</li>
                <li>创建 API Key</li>
              </ol>
              <a
                href="https://bailian.console.aliyun.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary-600 hover:underline text-sm mt-2"
              >
                前往百炼平台
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="p-3 rounded-lg bg-primary-50 border border-primary-200">
              <p className="text-primary-700 text-sm">
                <strong>安全提示：</strong>API Key 仅存储在您的浏览器本地，不会上传到任何服务器。
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button onClick={onClose} className="flex-1 btn-secondary">
              取消
            </button>
            <button
              onClick={handleSave}
              disabled={!inputKey.trim()}
              className="flex-1 btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {saved ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  已保存
                </>
              ) : (
                '保存'
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default ApiKeyModal
