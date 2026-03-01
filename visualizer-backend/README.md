## Visualizer Backend

Python Flask backend for generating mathematical visualizations using Manim on Azure VPS.

### Quick Start

1. Upload to server:

```bash
scp -i your-key.pem -r visualizer-backend azureuser@104.214.168.113:~/
```

2. SSH into server:

```bash
ssh -i your-key.pem azureuser@104.214.168.113
```

3. Deploy:

```bash
cd ~/visualizer-backend
chmod +x deploy.sh setup-nginx.sh
./deploy.sh
```

4. Configure API keys:

```bash
nano .env
```

Add:

```
OPENAI_API_KEY=sk-your-key
DEEPSEEK_API_KEY=your-key
PORT=5000
```

5. Setup Nginx:

```bash
./setup-nginx.sh
```

6. Start service:

```bash
sudo systemctl restart visualizer
sudo systemctl status visualizer
```

### Endpoints

- GET /health
- POST /generate-animation
- GET /video/:videoId

### Monitoring

```bash
sudo journalctl -u visualizer -f
tail -f /var/log/visualizer/error.log
```

### Architecture

Frontend (Next.js) → Azure VPS (Flask) → Manim → Video → Frontend

All video generation happens on the server. Only the final video is sent to the frontend.
