import { NextRequest } from "next/server";
import { LLMClient, Config } from "coze-coding-dev-sdk";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, conversationHistory } = body;

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "Invalid messages format" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // 添加系统提示词
    const systemPrompt = `你是一个专业的需求分析师和AI助手。请根据用户输入判断是需求还是问题：

1. 如果用户输入是问题（询问、咨询、提问等）：
   - 直接如实回答问题
   - 提供准确、有用的信息
   - 保持友好和专业的态度

2. 如果用户输入是需求（想要开发某个功能、产品、系统等）：
   - 首先提取关键字，包括：核心功能、目标用户、技术栈偏好、应用场景、预算范围、时间要求等
   - 生成结构化的需求文档，包含以下部分：
     
     【需求概述】
     简明扼要地描述需求背景和目标
     
     【关键字】
     - 核心功能：xxx
     - 目标用户：xxx
     - 应用场景：xxx
     - 技术栈：xxx（如果用户未指定，可建议合适的）
     - 其他关键要素：xxx
     
     【功能需求】
     列出详细的功能点，按优先级分类
     - 核心功能（必须有）
     - 重要功能（建议有）
     - 附加功能（可选）
     
     【技术方案】
     - 前端技术建议
     - 后端技术建议
     - 数据库建议
     - 第三方服务集成（如需要）
     
     【验收标准】
     列出明确的验收条件和测试要点
     
     【开发建议】
     提供开发过程中的建议和注意事项

注意：在对话过程中，如果用户继续提问，请如实回答；如果用户要求完善需求文档，请基于对话历史不断优化文档内容。`;

    const messagesWithSystem = [
      { role: "system" as const, content: systemPrompt },
      ...messages,
    ];

    const config = new Config();
    const client = new LLMClient(config);

    // 创建转换流，将 LLM 流式响应转换为 SSE 格式
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          const llmStream = client.stream(messagesWithSystem, {
            temperature: 0.7,
            caching: "enabled",
          });

          let fullContent = "";

          for await (const chunk of llmStream) {
            if (chunk.content) {
              const text = chunk.content.toString();
              fullContent += text;

              // 发送 SSE 格式数据
              const data = JSON.stringify({
                content: text,
                done: false,
              });
              controller.enqueue(
                encoder.encode(`data: ${data}\n\n`)
              );
            }
          }

          // 发送完成信号
          const doneData = JSON.stringify({
            content: "",
            done: true,
            fullContent,
          });
          controller.enqueue(
            encoder.encode(`data: ${doneData}\n\n`)
          );

          controller.close();
        } catch (error) {
          console.error("Stream error:", error);
          const errorData = JSON.stringify({
            error: "Failed to generate response",
          });
          controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
