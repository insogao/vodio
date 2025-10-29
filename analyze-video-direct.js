import { ensureEnv } from './env.js';
import { MultiServerMCPClient } from "@langchain/mcp-adapters";

// 强制要求从环境变量读取配置
ensureEnv(["Z_AI_API_KEY", "Z_AI_MODE"], "[env] Missing MCP server config:");

/**
 * 视频分析主函数 - 直接调用版本（不使用 Agent，只调用一次 API）
 * 使用 Z.ai MCP 服务器分析视频内容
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

    // 找到视频分析工具
    const videoAnalysisTool = tools.find(tool => tool.name === "analyze_video");

    if (!videoAnalysisTool) {
      throw new Error("未找到 analyze_video 工具");
    }

    // 构建分析提示词
    const analysisPrompt = question
      ? question
      : `请全面深入地分析这个视频，按照以下结构进行详细分析：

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

    console.log("\n📹 开始分析视频...");
    console.log("━".repeat(60));
    console.log(`📁 视频文件: ${videoPath}`);
    console.log("⏳ 正在调用 API（约需 30-60 秒）...\n");

    // 直接调用视频分析工具
    const startTime = Date.now();
    const result = await videoAnalysisTool.invoke({
      video_source: videoPath,
      prompt: analysisPrompt
    });
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);

    // 输出结果
    console.log("━".repeat(60));
    console.log(`✅ 分析完成（用时 ${duration} 秒）\n`);
    console.log("✨ 分析结果:\n");
    console.log(result);
    console.log("\n" + "━".repeat(60));

    return result;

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
const videoPath = process.argv[2] || "./test_video_20s.mp4";
const question = process.argv[3];

if (!videoPath) {
  console.error("❌ 请提供视频文件路径");
  console.log("\n使用方法:");
  console.log("  node analyze-video-direct.js <视频路径> [问题]");
  console.log("\n示例:");
  console.log('  node analyze-video-direct.js "./video.mp4"');
  console.log('  node analyze-video-direct.js "./video.mp4" "这个视频讲了什么内容？"');
  process.exit(1);
}

console.log("\n" + "═".repeat(60));
console.log("  🎥 视频分析工具 - 直接调用版本（仅调用一次 API）");
console.log("═".repeat(60) + "\n");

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
