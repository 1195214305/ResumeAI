/**
 * ResumeAI - 简历分析边缘函数
 *
 * 功能：
 * 1. 接收简历文本和目标职位
 * 2. 调用通义千问API进行分析
 * 3. 返回结构化的分析结果
 */

interface AnalyzeRequest {
  resumeText: string
  targetJob?: string
  apiKey: string
}

interface ResumeAnalysis {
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

export async function onRequest(context: any): Promise<Response> {
  const { request } = context

  // 处理 CORS 预检请求
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400'
      }
    })
  }

  // 只接受 POST 请求
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: '只支持 POST 请求' }), {
      status: 405,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    })
  }

  try {
    const body: AnalyzeRequest = await request.json()
    const { resumeText, targetJob, apiKey } = body

    if (!resumeText) {
      return new Response(JSON.stringify({ error: '请提供简历内容' }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      })
    }

    if (!apiKey) {
      return new Response(JSON.stringify({ error: '请提供 API 密钥' }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      })
    }

    // 构建分析提示词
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

    // 调用通义千问 API
    const aiResponse = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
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

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text()
      console.error('AI API Error:', errorText)
      return new Response(JSON.stringify({ error: 'AI 分析服务暂时不可用' }), {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      })
    }

    const aiData = await aiResponse.json()
    const content = aiData.choices?.[0]?.message?.content || ''

    // 解析 JSON 结果
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return new Response(JSON.stringify({ error: '无法解析分析结果' }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      })
    }

    const analysis: ResumeAnalysis = JSON.parse(jsonMatch[0])

    return new Response(JSON.stringify({
      success: true,
      analysis
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache'
      }
    })

  } catch (error) {
    console.error('Edge function error:', error)
    return new Response(JSON.stringify({
      error: '服务器内部错误',
      details: error instanceof Error ? error.message : '未知错误'
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    })
  }
}
