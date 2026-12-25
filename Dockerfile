FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3-venv ca-certificates libgomp1 && rm -rf /var/lib/apt/lists/*
RUN python3 -m venv /venv
ENV PATH="/venv/bin:$PATH" TORCH_HOME=/home/node/torch
RUN pip install --no-cache-dir torch==2.8.0+cpu torchaudio==2.8.0+cpu --extra-index-url https://download.pytorch.org/whl/cpu && pip install --no-cache-dir numpy omegaconf pyyaml
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY voice.py .
USER node
RUN python voice.py </dev/null
COPY . .
RUN node test.mjs && node verify.mjs
ENV OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 MALLOC_ARENA_MAX=2
ENV CLIP_DIR=/home/node/clips
RUN node server.mjs --prepare && python mix.py
CMD ["node","server.mjs"]

