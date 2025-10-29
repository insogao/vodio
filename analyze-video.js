import { ensureEnv, ensureOneOf } from './env.js';
import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import { ChatOpenAI } from "@langchain/openai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";

// 强制要求从环境变量读取配置（仅允许 .env 或进程环境提供）
ensureEnv(["Z_AI_API_KEY", "Z_AI_MODE"], "[env] Missing MCP server config:");
ensureOneOf(["ZHIPU_API_KEY", "Z_AI_API_KEY"], "[env] Missing model API key:");
if (!process.env.OPENAI_API_KEY) {
  process.env.OPENAI_API_KEY = process.env.ZHIPU_API_KEY || process.env.Z_AI_API_KEY;
}

/**
 * 视频分析主函数
 * 使用 LangChain 和 Z.ai MCP 服务器分析视频内容
 * 大模型使用 ZHIPU AI GLM-4.6
 */
async function analyzeVideo(videoPath, question) {
  console.log("🎬 初始化 MCP 客户端...");

  // 配置 Z.ai MCP 服务器
  const mcpClient = new MultiServerMCPClient({
    "zai": {
      transport: "stdio",
      command: "npx",
      args: ["-y", "@z_ai/mcp-server"],
      env: {
        Z_AI_API_KEY: process.env.Z_AI_API_KEY,
        Z_AI_MODE: process.env.Z_AI_MODE
      }
    }
  });

  try {
    // 获取 MCP 工具
    console.log("🔧 加载 MCP 工具...");
    const tools = await mcpClient.getTools();
    console.log(`✅ 已加载 ${tools.length} 个工具:`, tools.map(t => t.name).join(", "));

    // 初始化大模型 - 使用 ZHIPU AI GLM-4.6
    console.log("🤖 初始化 ZHIPU GLM-4.6 模型...");
    const model = new ChatOpenAI({
      modelName: "glm-4.6",
      temperature: 1.0,
      maxTokens: 65536,
      configuration: {
        baseURL: "https://open.bigmodel.cn/api/paas/v4"
      }
    });

    // 创建 ReAct Agent
    console.log("🎯 创建 Agent...");
    const agent = createReactAgent({
      llm: model,
      tools: tools
    });

    // 构建分析提示词
    const prompt = question
      ? `请分析这个视频文件: ${videoPath}\n\n用户问题: ${question}`
      : `请全面深入地分析这个视频文件: ${videoPath}

请按照以下结构进行详细分析，每个部分都要充分展开：

## 1. 📝 语音内容（语音转文字）
- 完整记录视频中的口述内容
- 按时间顺序整理关键对话和解说词
- 标注重点语句和核心信息
- 如有多人对话，请区分说话者

## 2. 👔 人物穿搭风格
- 详细描述出镜人物的服装搭配
- 分析服装的风格定位（商务/休闲/时尚/运动等）
- 注意配饰、发型等细节
- 评价整体穿搭与视频主题的契合度

## 3. 🎭 肢体动作与表情
- 描述人物的肢体语言和手势
- 分析表情变化和情绪表达
- 记录关键动作和姿态
- 评估肢体语言的专业性和感染力

## 4. 🎬 场景设计与布置
- 详细描述拍摄场景的环境设置
- 分析背景装饰物品和道具
- 评价灯光、色调、构图
- 讨论场景设计与内容主题的关联性

## 5. 🎯 视频主题与核心信息
- 总结视频的主要主题和目的
- 提炼核心观点和关键信息
- 分析目标受众和传播意图
- 评估信息传达的有效性

## 6. 📊 整体评价
- 视频制作的专业水平
- 内容的价值和实用性
- 亮点与不足
- 改进建议

请用中文详细分析，使用清晰的 Markdown 格式输出。`;

    console.log("\n📹 开始分析视频...\n");
    console.log("━".repeat(60));

    // 执行视频分析
    const result = await agent.invoke({
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    });

    // 输出结果
    console.log("━".repeat(60));
    console.log("\n✨ 分析结果:\n");

    const lastMessage = result.messages[result.messages.length - 1];
    console.log(lastMessage.content);
    console.log("\n" + "━".repeat(60));

    return lastMessage.content;

  } catch (error) {
    console.error("❌ 错误:", error.message);
    if (error.response) {
      console.error("API 响应:", error.response.data);
    }
    throw error;
  } finally {
    // 关闭 MCP 客户端连接
    await mcpClient.close();
    console.log("\n🔌 MCP 客户端已关闭");
  }
}

// 命令行参数处理
const videoPath = process.argv[2] || "./n8n 全新功能炸裂！ AI 自动生成工作流，从此不再手动拉节点！.mp4";
const question = process.argv[3];

if (!videoPath) {
  console.error("❌ 请提供视频文件路径");
  console.log("\n使用方法:");
  console.log("  node analyze-video.js <视频路径> [问题]");
  console.log("\n示例:");
  console.log('  node analyze-video.js "./video.mp4"');
  console.log('  node analyze-video.js "./video.mp4" "这个视频讲了什么内容？"');
  process.exit(1);
}

// 执行分析
analyzeVideo(videoPath, question)
  .then(() => {
    console.log("\n✅ 分析完成");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ 分析失败:", error);
    process.exit(1);
  });
