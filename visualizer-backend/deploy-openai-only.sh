#!/bin/bash

# Deploy visualizer backend with OpenAI only
# Usage: ./deploy-openai-only.sh <vm-ip> <pem-key-path> <openai-api-key>

VM_IP=$1
PEM_KEY=$2
OPENAI_KEY=$3

if [ -z "$VM_IP" ] || [ -z "$PEM_KEY" ] || [ -z "$OPENAI_KEY" ]; then
    echo "Usage: ./deploy-openai-only.sh <vm-ip> <pem-key-path> <openai-api-key>"
    echo "Example: ./deploy-openai-only.sh 20.123.45.67 Arise-ai_key.pem sk-proj-..."
    exit 1
fi

echo "Deploying to VM: $VM_IP"

# Upload all files
echo "Uploading files..."
scp -i "$PEM_KEY" -r . azureuser@$VM_IP:~/visualizer-backend/

# Connect and deploy
echo "Deploying on server..."
ssh -i "$PEM_KEY" azureuser@$VM_IP << 'ENDSSH'
    cd ~/visualizer-backend
    chmod +x deploy.sh setup-nginx.sh
    
    # Install system dependencies
    sudo apt update
    sudo apt install -y python3-venv python3-pip ffmpeg
    
    # Create virtual environment
    python3 -m venv venv
    source venv/bin/activate
    
    # Install Python packages
    pip install -r requirements.txt
    
    # Create output directory
    sudo mkdir -p /var/www/visualizer/outputs
    sudo chown azureuser:azureuser /var/www/visualizer/outputs
    
    # Create log directory
    sudo mkdir -p /var/log/visualizer
    sudo chown azureuser:azureuser /var/log/visualizer
    
    # Setup systemd service
    sudo cp visualizer.service /etc/systemd/system/
    sudo systemctl daemon-reload
    sudo systemctl enable visualizer
    
    # Setup nginx
    sudo apt install -y nginx
    sudo cp nginx.conf /etc/nginx/sites-available/visualizer
    sudo ln -sf /etc/nginx/sites-available/visualizer /etc/nginx/sites-enabled/
    sudo rm -f /etc/nginx/sites-enabled/default
    sudo systemctl restart nginx
    
    # Open firewall
    sudo ufw allow 80/tcp
    sudo ufw allow 22/tcp
    
    echo "Deployment complete!"
ENDSSH

# Configure with OpenAI key
echo "Configuring with OpenAI key..."
ssh -i "$PEM_KEY" azureuser@$VM_IP << ENDSSH
    cd ~/visualizer-backend
    
    # Set environment variables
    echo "OPENAI_API_KEY=$OPENAI_KEY" > .env
    echo "PORT=5000" >> .env
    
    # Update service file with actual key
    sudo sed -i "s/your-openai-key-here/$OPENAI_KEY/g" /etc/systemd/system/visualizer.service
    sudo systemctl daemon-reload
    sudo systemctl restart visualizer
    
    echo "OpenAI key configured!"
ENDSSH

echo "Deployment to $VM_IP completed!"
echo ""
echo "Test your server:"
echo "curl http://$VM_IP/health"
echo "curl -X POST http://$VM_IP/generate-animation -H 'Content-Type: application/json' -d '{\"prompt\":\"test circle\"}'"
