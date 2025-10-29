#!/bin/bash

# 视频压缩脚本
# 将视频压缩到 8MB 以下以便 MCP 服务器分析

if [ $# -eq 0 ]; then
    echo "使用方法: ./compress-video.sh <输入视频> [输出视频]"
    echo "示例: ./compress-video.sh input.mp4 output.mp4"
    exit 1
fi

INPUT_VIDEO="$1"
OUTPUT_VIDEO="${2:-compressed_$(basename "$1")}"

# 检查 ffmpeg 是否安装
if ! command -v ffmpeg &> /dev/null; then
    echo "错误: 未找到 ffmpeg"
    echo "请安装 ffmpeg:"
    echo "  macOS: brew install ffmpeg"
    echo "  Ubuntu: sudo apt-get install ffmpeg"
    exit 1
fi

echo "正在压缩视频: $INPUT_VIDEO"
echo "目标大小: < 8MB"

# 压缩视频 - 降低分辨率和比特率
ffmpeg -i "$INPUT_VIDEO" \
    -vf "scale=640:-1" \
    -c:v libx264 \
    -crf 28 \
    -preset fast \
    -c:a aac \
    -b:a 64k \
    -fs 7M \
    "$OUTPUT_VIDEO"

if [ $? -eq 0 ]; then
    SIZE=$(du -h "$OUTPUT_VIDEO" | cut -f1)
    echo "✅ 压缩成功!"
    echo "输出文件: $OUTPUT_VIDEO"
    echo "文件大小: $SIZE"
else
    echo "❌ 压缩失败"
    exit 1
fi
