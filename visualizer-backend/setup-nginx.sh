#!/bin/bash

set -e

echo "Installing Nginx..."
sudo apt-get update
sudo apt-get install -y nginx

echo "Configuring Nginx..."
sudo cp nginx.conf /etc/nginx/sites-available/visualizer
sudo ln -sf /etc/nginx/sites-available/visualizer /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

echo "Testing Nginx configuration..."
sudo nginx -t

echo "Restarting Nginx..."
sudo systemctl restart nginx
sudo systemctl enable nginx

echo "Nginx setup completed!"
