FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3-venv ca-certificates libgomp1 && rm -rf /var/lib/apt/lists/*
RUN python3 -m venv /venv
ENV PATH="/venv/bin:$PATH" TORCH_HOME=/home/node/torch
RUN pip install --no-cache-dir torch==2.8.0+cpu torchaudio==2.8.0+cpu --index-url https://download.pytorch.org/whl/cpu && pip install --no-cache-dir numpy omegaconf pyyaml
WORKDIR /app
COPY . .
USER node
RUN node test.mjs && node verify.mjs
RUN python voice.py </dev/null
CMD ["node","server.mjs"]
