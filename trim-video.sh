#!/bin/bash

# 视频截取脚本
# 截取视频的前 N 秒用于测试

DURATION="${1:-30}"  # 默认截取30秒
INPUT_VIDEO="${2:-n8n 全新功能炸裂！ AI 自动生成工作流，从此不再手动拉节点！.mp4}"
OUTPUT_VIDEO="${3:-test_video_${DURATION}s.mp4}"

# 检查 ffmpeg 是否安装
if ! command -v ffmpeg &> /dev/null; then
    echo "错误: 未找到 ffmpeg"
    echo "请安装 ffmpeg:"
    echo "  macOS: brew install ffmpeg"
    echo "  Ubuntu: sudo apt-get install ffmpeg"
    exit 1
fi

# 检查输入文件是否存在
if [ ! -f "$INPUT_VIDEO" ]; then
    echo "错误: 找不到视频文件: $INPUT_VIDEO"
    echo "当前目录的视频文件:"
    ls -1 *.mp4 2>/dev/null || echo "  (无 .mp4 文件)"
    exit 1
fi

echo "正在截取视频前 ${DURATION} 秒..."
echo "输入: $INPUT_VIDEO"
echo "输出: $OUTPUT_VIDEO"

# 截取视频 - 使用引号保护文件名
ffmpeg -i "$INPUT_VIDEO" \
    -t "$DURATION" \
    -c copy \
    -y "$OUTPUT_VIDEO"

if [ $? -eq 0 ]; then
    SIZE=$(du -h "$OUTPUT_VIDEO" | cut -f1)
    echo "✅ 截取成功!"
    echo "输出文件: $OUTPUT_VIDEO"
    echo "文件大小: $SIZE"
    echo ""
    echo "现在可以运行:"
    echo "  node analyze-video.js \"$OUTPUT_VIDEO\" \"这个视频讲了什么？\""
else
    echo "❌ 截取失败"
    exit 1
fi
