#!/usr/bin/env bash
# Reinstala as ferramentas do editor de vídeo (Linux). Pode rodar mais de uma vez.
set -e
cd "$(dirname "$0")"
pip install -q auto-editor yt-dlp
mkdir -p ferramentas/modelos
if [ ! -x ferramentas/whisper.cpp/build/bin/whisper-cli ]; then
  [ -d ferramentas/whisper.cpp ] || git clone -q --depth 1 https://github.com/ggml-org/whisper.cpp ferramentas/whisper.cpp
  cmake -S ferramentas/whisper.cpp -B ferramentas/whisper.cpp/build -DCMAKE_BUILD_TYPE=Release >/dev/null
  cmake --build ferramentas/whisper.cpp/build -j4 --target whisper-cli >/dev/null
fi
if [ ! -s ferramentas/modelos/ggml-small.bin ]; then
  curl -fsL -o ferramentas/modelos/ggml-small.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin
fi
echo "Ferramentas prontas."
