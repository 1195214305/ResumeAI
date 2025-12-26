/**
 * ResumeAI - 简历优化建议边缘函数
 *
 * 功能：
 * 1. 根据分析结果生成具体的优化建议
 * 2. 提供改写示例
 */

interface OptimizeRequest {
  originalText: string
  section: string
  issue: string
  apiKey: string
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
    const body: OptimizeRequest = await request.json()
    const { originalText, section, issue, apiKey } = body

    if (!originalText || !section || !apiKey) {
      return new Response(JSON.stringify({ error: '缺少必要参数' }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      })
    }

    // 构建优化提示词
    const systemPrompt = `你是一位专业的简历优化顾问。请根据用户提供的简历片段和问题，给出具体的优化建议和改写示例。

要求：
1. 保持原有信息的真实性
2. 使用STAR法则（情境-任务-行动-结果）
3. 添加量化数据
4. 使用行动动词开头
5. 突出个人贡献和成果

请以JSON格式返回：
{
  "optimizedText": "优化后的文本",
  "explanation": "优化说明",
  "tips": ["技巧1", "技巧2"]
}`

    const userPrompt = `请优化以下简历内容：

原文（${section}部分）：
${originalText}

${issue ? `需要解决的问题：${issue}` : ''}

请返回JSON格式的优化结果。`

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
        max_tokens: 1000
      })
    })

    if (!aiResponse.ok) {
      return new Response(JSON.stringify({ error: 'AI 服务暂时不可用' }), {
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
      return new Response(JSON.stringify({ error: '无法解析优化结果' }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      })
    }

    const result = JSON.parse(jsonMatch[0])

    return new Response(JSON.stringify({
      success: true,
      ...result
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
      error: '服务器内部错误'
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    })
  }
}
