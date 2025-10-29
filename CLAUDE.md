# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is an MCP (Model Context Protocol) video analysis project using LangChain to integrate with the Z.ai MCP server and ZHIPU AI's GLM-4.6 model. The project enables intelligent video content analysis through LLM-powered agents.

## MCP Server Configuration

The main configuration is in the `code` file, which contains:

- **MCP Server**: `@z_ai/mcp-server` (accessed via npx)
- **API Provider**: ZHIPU AI (智谱AI)
- **Model**: glm-4.6
- **API Endpoint**: `https://open.bigmodel.cn/api/paas/v4/chat/completions`

### Environment Variables

Required environment variables for running the MCP server:
```bash
Z_AI_API_KEY="YOUR_Z_AI_API_KEY"
Z_AI_MODE="ZHIPU"
```

### Running the MCP Server

Start the MCP server:
```bash
Z_AI_API_KEY="YOUR_Z_AI_API_KEY" Z_AI_MODE="ZHIPU" npx @z_ai/mcp-server
```

## API Usage Examples

The `code` file contains curl examples for both streaming and non-streaming API calls:

**Non-streaming**:
```bash
curl -X POST "https://open.bigmodel.cn/api/paas/v4/chat/completions" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer <API_KEY>" \
    -d '{"model": "glm-4.6", "messages": [...], "thinking": {"type": "enabled"}, "max_tokens": 65536, "temperature": 1.0}'
```

**Streaming** (add `"stream": true` to the request body):
```bash
curl -X POST "https://open.bigmodel.cn/api/paas/v4/chat/completions" \
    -H "Content-Type: application/json" \
    -H "Authorization: <API_KEY>" \
    -d '{"model": "glm-4.6", "messages": [...], "thinking": {"type": "enabled"}, "stream": true, "max_tokens": 65536, "temperature": 1.0}'
```

## Claude Code Browser Automation

The `.claude/settings.local.json` file contains permissions for Chrome DevTools MCP integration, allowing:
- Page listing and navigation
- Taking snapshots and screenshots
- Form filling and clicking
- JavaScript evaluation
- Waiting for page elements

These permissions enable Claude Code to perform browser automation tasks without requiring additional approval.

## Development Commands

### Install Dependencies
```bash
npm install
```

### Analyze Video
Analyze the default video in the directory:
```bash
npm run analyze
```

Analyze a specific video:
```bash
node analyze-video.js "./path/to/video.mp4"
```

Analyze with a specific question:
```bash
node analyze-video.js "./video.mp4" "这个视频的主要内容是什么？"
```

## Project Architecture

### Key Components

1. **analyze-video.js**: Main video analysis script using LangChain MCP adapters
   - Initializes MultiServerMCPClient with Z.ai MCP server configuration
   - Loads MCP tools from the Z.ai server
   - Creates a ReAct agent with LLM and MCP tools
   - Processes video analysis requests and outputs results

2. **LangChain MCP Integration**:
   - Uses `@langchain/mcp-adapters` for MCP protocol support
   - Supports stdio transport for local MCP server communication
   - Automatically passes environment variables (Z_AI_API_KEY, Z_AI_MODE) to MCP server

3. **Z.ai MCP Server**:
   - Provides video analysis capabilities via MCP tools
   - Runs via `npx @z_ai/mcp-server` with ZHIPU mode
   - Already configured with API key and credits

### Configuration Flow

```
analyze-video.js
  → MultiServerMCPClient (stdio transport)
    → npx @z_ai/mcp-server (with env vars)
      → Z.ai video analysis tools
        → ZHIPU AI GLM-4.6 model
```

## Environment Variables

Required in `.env` file (see `.env.example`):
- `Z_AI_API_KEY`: Z.ai API key for MCP server
- `Z_AI_MODE`: Set to "ZHIPU" for ZHIPU AI mode
- `ZHIPU_API_KEY`: ZHIPU AI API key for GLM-4.6 model (same as Z_AI_API_KEY)

## ZHIPU AI GLM-4.6 Configuration

The project uses ZHIPU AI's GLM-4.6 model via OpenAI-compatible API:
- **Base URL**: `https://open.bigmodel.cn/api/paas/v4`
- **Model**: `glm-4.6`
- **API Key**: `YOUR_ZHIPU_API_KEY`
- **Implementation**: Uses `ChatOpenAI` from `@langchain/openai` with custom baseURL
- **Parameters**:
  - temperature: 1.0
  - max_tokens: 65536
  - thinking mode: enabled
