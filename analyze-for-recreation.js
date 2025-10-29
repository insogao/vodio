import { ensureEnv } from './env.js';
import { MultiServerMCPClient } from "@langchain/mcp-adapters";

// 强制要求从环境变量读取配置
ensureEnv(["Z_AI_API_KEY", "Z_AI_MODE"], "[env] Missing MCP server config:");

/**
 * 视频拆解分析 - 专注于 AI 视频生成的关键要素
 */
async function analyzeForRecreation(videoPath) {
  console.log("🎬 初始化 MCP 客户端...");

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
    console.log("🔧 加载 MCP 工具...");
    const tools = await mcpClient.getTools();
    const videoAnalysisTool = tools.find(tool => tool.name === "analyze_video");

    if (!videoAnalysisTool) {
      throw new Error("未找到 analyze_video 工具");
    }

    // 精简的提示词 - 专注于 AI 视频生成需要的信息
    const recreationPrompt = `请拆解这个视频，提取用于 AI 视频生成的关键信息。请按以下格式输出：

## 📝 文案脚本（逐句）
按时间顺序列出完整的口述内容，每句话单独一行，便于配音：
- 第1句：[内容]
- 第2句：[内容]
...

## 🎬 分镜脚本（用于 AI 视频生成）
为每个关键场景提供 AI 生成视频的提示词，格式如下：

**场景1** (0:00-0:05)
- 视觉描述：[详细描述画面内容、人物、动作、环境]
- 镜头运动：[固定/推进/拉远/平移等]
- AI 提示词：[英文prompt，适合Runway/Pika等工具]

**场景2** (0:05-0:10)
...

## 👤 人物设定
- 外观：[性别、年龄、发型、穿着风格]
- 表情：[主要表情状态]
- 动作风格：[肢体语言特点]

## 🎨 视觉风格
- 色调：[主色调、氛围]
- 场景：[环境类型、背景元素]
- 灯光：[光线特点]

## 🎵 音频元素
- BGM 风格：[音乐类型、节奏]
- 音效：[需要的音效]
- 语速语调：[说话节奏特点]

## 📊 制作要点
- 视频时长：[总时长]
- 节奏：[剪辑节奏特点]
- 转场：[转场方式]
- 特效：[需要的特效]

请用简洁实用的语言，重点关注可执行的生成参数。`;

    console.log("\n📹 开始拆解视频（用于 AI 复现）...");
    console.log("━".repeat(60));
    console.log(`📁 视频文件: ${videoPath}`);
    console.log("⏳ 正在分析（约需 30-60 秒）...\n");

    const startTime = Date.now();
    const result = await videoAnalysisTool.invoke({
      video_source: videoPath,
      prompt: recreationPrompt
    });
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);

    console.log("━".repeat(60));
    console.log(`✅ 拆解完成（用时 ${duration} 秒）\n`);
    console.log("✨ 视频拆解结果（AI 生成指南）:\n");
    console.log(result);
    console.log("\n" + "━".repeat(60));

    return result;

  } catch (error) {
    console.error("❌ 错误:", error.message);
    throw error;
  } finally {
    await mcpClient.close();
    console.log("\n🔌 MCP 客户端已关闭");
  }
}

// 命令行参数处理
const videoPath = process.argv[2] || "./test_video_20s.mp4";

if (!videoPath) {
  console.error("❌ 请提供视频文件路径");
  console.log("\n使用方法:");
  console.log("  node analyze-for-recreation.js <视频路径>");
  console.log("\n示例:");
  console.log('  node analyze-for-recreation.js "./video.mp4"');
  process.exit(1);
}

console.log("\n" + "═".repeat(60));
console.log("  🎥 热门视频拆解工具 - AI 复现版");
console.log("  提取分镜、文案、视觉风格等 AI 生成所需信息");
console.log("═".repeat(60) + "\n");

// 执行分析
analyzeForRecreation(videoPath)
  .then(() => {
    console.log("\n✅ 拆解完成！可以使用以上信息进行 AI 视频生成");
    console.log("\n💡 建议工具:");
    console.log("  - 视频生成: Runway Gen-3, Pika, Kling");
    console.log("  - 配音: ElevenLabs, Azure TTS");
    console.log("  - 剪辑: CapCut, Premiere Pro");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ 拆解失败:", error);
    process.exit(1);
  });
