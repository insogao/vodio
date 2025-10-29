#!/usr/bin/env python3
"""
视频截取工具
截取视频的前 N 秒用于测试
"""

import sys
import os

def trim_video_info():
    """显示使用说明"""
    print("=" * 60)
    print("视频截取工具")
    print("=" * 60)
    print("\n由于需要处理视频，请安装 ffmpeg:")
    print("\n方法1 - 使用 Homebrew (推荐):")
    print("  brew install ffmpeg")
    print("\n方法2 - 手动下载:")
    print("  访问 https://ffmpeg.org/download.html")
    print("\n安装后运行:")
    print("  ./trim-video.sh 20  # 截取前20秒")
    print("  ./trim-video.sh 30  # 截取前30秒")
    print("\n或者，你可以使用在线工具:")
    print("  1. https://online-video-cutter.com/")
    print("  2. https://clideo.com/cut-video")
    print("=" * 60)

if __name__ == "__main__":
    trim_video_info()

    # 检查 moviepy 是否可用
    try:
        from moviepy.editor import VideoFileClip

        duration = int(sys.argv[1]) if len(sys.argv) > 1 else 20
        input_video = sys.argv[2] if len(sys.argv) > 2 else "./n8n 全新功能炸裂！ AI 自动生成工作流，从此不再手动拉节点！.mp4"
        output_video = f"test_video_{duration}s.mp4"

        print(f"\n使用 MoviePy 截取视频前 {duration} 秒...")
        print(f"输入: {input_video}")
        print(f"输出: {output_video}")

        clip = VideoFileClip(input_video).subclip(0, duration)
        clip.write_videofile(output_video, codec='libx264', audio_codec='aac')
        clip.close()

        size = os.path.getsize(output_video) / (1024 * 1024)
        print(f"\n✅ 截取成功!")
        print(f"输出文件: {output_video}")
        print(f"文件大小: {size:.2f} MB")
        print(f"\n现在可以运行:")
        print(f'  node analyze-video.js "{output_video}" "这个视频讲了什么？"')

    except ImportError:
        print("\n提示: 如果想使用 Python 截取视频，请安装 moviepy:")
        print("  pip install moviepy")
