#!/bin/bash

PEM_KEY="$1"
SERVER_IP="104.214.168.113"
SERVER_USER="azureuser"

if [ -z "$PEM_KEY" ]; then
    echo "Usage: ./quick-deploy.sh path/to/your-key.pem"
    exit 1
fi

echo "Uploading files to Azure VPS..."
scp -i "$PEM_KEY" -r . ${SERVER_USER}@${SERVER_IP}:~/visualizer-backend/

echo "Connecting to server and deploying..."
ssh -i "$PEM_KEY" ${SERVER_USER}@${SERVER_IP} << 'ENDSSH'
    cd ~/visualizer-backend
    chmod +x deploy.sh setup-nginx.sh
    ./deploy.sh
    
    echo "Please configure your .env file now..."
    read -p "Press enter when you've updated the .env file..."
    
    ./setup-nginx.sh
    sudo systemctl restart visualizer
    
    echo "Deployment complete! Testing..."
    sleep 2
    curl http://localhost:5000/health
ENDSSH

echo "Deployment finished!"
echo "Test with: curl http://${SERVER_IP}/health"
