# MCP 视频分析工具

使用 LangChain 和 Z.ai MCP 服务器进行视频内容分析。

## 功能特性

- 🎬 支持视频内容分析
- 🤖 集成 LangChain MCP 适配器
- 💡 使用 Z.ai MCP 服务器（已充值）
- 📊 智能问答和内容提取

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入你的 API Keys。

### 3. 分析视频

**基础分析**（推荐，只调用一次 API）：
```bash
npm run analyze
# 或
node analyze-video-direct.js "./path/to/your/video.mp4"
```

**自定义问题分析**：
```bash
node analyze-video-direct.js "./video.mp4" "这个视频讲了什么内容？"
```

**使用 Agent 版本**（会调用 2 次 API，不推荐）：
```bash
npm run analyze:agent
# 或
node analyze-video.js "./video.mp4"
```

## 使用示例

```javascript
import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import { ChatOpenAI } from "@langchain/openai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";

// 配置 Z.ai MCP 服务器
const mcpClient = new MultiServerMCPClient({
  "zai": {
    transport: "stdio",
    command: "npx",
    args: ["-y", "@z_ai/mcp-server"],
    env: {
      Z_AI_API_KEY: "YOUR_Z_AI_API_KEY",
      Z_AI_MODE: "ZHIPU"
    }
  }
});

// 初始化 ZHIPU GLM-4.6 模型
const model = new ChatOpenAI({
  modelName: "glm-4.6",
  temperature: 1.0,
  maxTokens: 65536,
  openAIApiKey: "YOUR_ZHIPU_API_KEY",
  configuration: {
    baseURL: "https://open.bigmodel.cn/api/paas/v4"
  }
});

// 获取工具并创建 Agent
const tools = await mcpClient.getTools();
const agent = createReactAgent({ llm: model, tools });

// 分析视频
const result = await agent.invoke({
  messages: [{
    role: "user",
    content: "分析这个视频: ./video.mp4"
  }]
});
```

## 项目结构

```
.
├── package.json           # 项目配置
├── analyze-video.js       # 视频分析主程序
├── .env.example          # 环境变量示例
├── code                  # MCP 配置和 API 示例
└── README.md             # 本文档
```

## MCP 服务器配置

Z.ai MCP 服务器通过 stdio 传输协议运行：

```json
{
  "transport": "stdio",
  "command": "npx",
  "args": ["-y", "@z_ai/mcp-server"],
  "env": {
    "Z_AI_API_KEY": "your_api_key",
    "Z_AI_MODE": "ZHIPU"
  }
}
```

## 常见问题

### Q: 如何更换大模型？

A: 编辑 `analyze-video.js`，修改模型配置部分。当前使用的是 ZHIPU AI GLM-4.6，通过 ChatOpenAI 适配器（兼容 OpenAI API 格式）。

### Q: 为什么使用 ChatOpenAI 而不是专门的 ZHIPU 包？

A: ZHIPU AI 的 API 兼容 OpenAI 格式，使用 `@langchain/openai` 的 ChatOpenAI 并配置 baseURL 即可，无需额外的包。

### Q: 支持哪些视频格式？

A: 取决于 Z.ai MCP 服务器支持的格式。常见的 MP4、AVI、MOV 等格式通常都支持。

### Q: 视频文件大小限制是多少？

A: **Z.ai MCP 服务器限制视频大小为 8MB**。如果视频超过此限制，有以下解决方案：

1. **截取视频片段**（推荐用于测试）:
   ```bash
   # 安装 ffmpeg
   brew install ffmpeg

   # 截取前20秒
   ./trim-video.sh 20

   # 然后分析截取的视频
   node analyze-video.js "test_video_20s.mp4" "这个视频讲了什么？"
   ```

2. **提供在线视频链接**: 如果视频托管在网上，可以直接提供 URL

3. **使用在线工具截取**:
   - https://online-video-cutter.com/
   - https://clideo.com/cut-video

### Q: 分析需要多长时间？

A: 取决于视频长度和内容复杂度，通常需要几十秒到几分钟。对于 8MB 以内的短视频，一般在 1-2 分钟内完成。

## 技术栈

- [LangChain](https://docs.langchain.com/) - LLM 应用框架
- [@langchain/mcp-adapters](https://docs.langchain.com/oss/javascript/langchain/mcp) - MCP 协议适配器
- [Z.ai MCP Server](https://github.com/z-ai/mcp-server) - 视频分析服务
- [ZHIPU AI GLM-4.6](https://open.bigmodel.cn/) - 大语言模型

## License

MIT
