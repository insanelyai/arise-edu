#!/bin/bash

set -e

echo "Starting deployment..."

sudo apt-get update
sudo apt-get install -y python3-pip python3-venv ffmpeg libcairo2-dev libpango1.0-dev texlive texlive-latex-extra

python3 -m venv venv
source venv/bin/activate

pip install --upgrade pip
pip install -r requirements.txt

sudo mkdir -p /var/www/visualizer/outputs
sudo mkdir -p /var/log/visualizer
sudo chown -R $USER:$USER /var/www/visualizer
sudo chown -R $USER:$USER /var/log/visualizer

if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo "Please edit .env file with your API keys"
fi

sudo cp visualizer.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable visualizer
sudo systemctl restart visualizer

echo "Deployment completed!"
echo "Check status with: sudo systemctl status visualizer"
