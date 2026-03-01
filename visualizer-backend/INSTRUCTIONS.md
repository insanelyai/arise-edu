## Complete Deployment Instructions

### Prerequisites

- Azure VPS IP: 104.214.168.113
- PEM key file for SSH access
- OpenAI or DeepSeek API key

### Step-by-Step Deployment

#### 1. Prepare Files Locally

Ensure you have your PEM key file ready.

#### 2. Upload Backend to Server

```bash
scp -i path/to/your-key.pem -r visualizer-backend azureuser@104.214.168.113:~/
```

#### 3. Connect to Server

```bash
ssh -i path/to/your-key.pem azureuser@104.214.168.113
```

#### 4. Run Deployment Script

```bash
cd ~/visualizer-backend
chmod +x deploy.sh setup-nginx.sh
./deploy.sh
```

This will:

- Install Python and dependencies
- Install Manim and system requirements
- Create necessary directories
- Set up the systemd service

#### 5. Configure Environment Variables

```bash
cd ~/visualizer-backend
cp env.example .env
nano .env
```

Update with your keys:

```
OPENAI_API_KEY=sk-your-actual-key-here
DEEPSEEK_API_KEY=your-deepseek-key-here
PORT=5000
```

Save and exit (Ctrl+X, Y, Enter)

#### 6. Setup Nginx Reverse Proxy

```bash
./setup-nginx.sh
```

#### 7. Start the Service

```bash
sudo systemctl restart visualizer
sudo systemctl status visualizer
```

You should see "active (running)" in green.

#### 8. Test the Deployment

```bash
curl http://104.214.168.113/health
```

Expected response:

```json
{ "status": "healthy", "timestamp": "..." }
```

#### 9. Update Frontend Environment

On your local machine, add to `.env.local`:

```bash
VISUALIZER_BACKEND_URL=http://104.214.168.113
```

#### 10. Test Full Integration

Visit your frontend and try the visualizer feature.

### Monitoring Commands

```bash
sudo journalctl -u visualizer -f
tail -f /var/log/visualizer/error.log
tail -f /var/log/visualizer/access.log
sudo systemctl status visualizer
sudo systemctl status nginx
```

### Troubleshooting

#### Service Won't Start

```bash
sudo journalctl -u visualizer -n 100
```

Check Python path:

```bash
which python3
/home/azureuser/visualizer-backend/venv/bin/python
```

#### Port Issues

Check if port 5000 is available:

```bash
sudo netstat -tulpn | grep 5000
```

#### Permission Issues

```bash
sudo chown -R azureuser:azureuser /var/www/visualizer
sudo chown -R azureuser:azureuser /var/log/visualizer
```

#### Nginx Issues

```bash
sudo nginx -t
sudo systemctl restart nginx
```

#### Video Generation Fails

Check Manim installation:

```bash
source venv/bin/activate
manim --version
```

Check ffmpeg:

```bash
ffmpeg -version
```

### Maintenance

#### Restart Service

```bash
sudo systemctl restart visualizer
```

#### View Logs

```bash
sudo journalctl -u visualizer --since "1 hour ago"
```

#### Manual Cleanup

```bash
curl -X POST http://localhost:5000/cleanup
```

#### Update Code

```bash
cd ~/visualizer-backend
git pull
source venv/bin/activate
pip install -r requirements.txt
sudo systemctl restart visualizer
```

### Security Recommendations

1. Setup firewall:

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw enable
```

2. Setup SSL (optional but recommended):

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

3. Restrict API access (add to nginx.conf):

```nginx
location /generate-animation {
    allow your.frontend.ip;
    deny all;
    proxy_pass http://127.0.0.1:5000;
}
```

### Architecture Overview

```
User Browser
    ↓
Next.js Frontend (your-domain.com)
    ↓
API Route (/api/generate-animation)
    ↓
HTTP Request
    ↓
Azure VPS (104.214.168.113)
    ↓
Nginx (Port 80) → Gunicorn (Port 5000)
    ↓
Flask App
    ↓
Manim (Python)
    ↓
Video Generation
    ↓
Return Video URL
    ↓
Frontend displays video
```

All processing happens on the Azure server. The frontend only receives the final video URL.
