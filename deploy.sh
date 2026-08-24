#!/bin/bash
set -e

echo "==========================================="
echo "   KINETICSCAN AUTOMATED DEPLOYMENT"
echo "==========================================="

# 1. Update and install prerequisites
echo "[1/6] Updating system and installing prerequisites..."
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx certbot python3-certbot-nginx

# 2. Install Docker & Docker Compose
echo "[2/6] Installing Docker..."
if ! command -v docker &> /dev/null; then
    sudo apt-get install -y ca-certificates curl
    sudo install -m 0755 -d /etc/apt/keyrings
    sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
    sudo chmod a+r /etc/apt/keyrings/docker.asc
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    sudo apt-get update
    sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    sudo usermod -aG docker ubuntu
else
    echo "Docker is already installed."
fi

# 3. Clone Repository
echo "[3/6] Cloning Repository..."
if [ -d "/home/ubuntu/KineticScan_V1" ]; then
    echo "Directory exists, pulling latest..."
    cd /home/ubuntu/KineticScan_V1
    git pull origin main
else
    git clone https://github.com/mrajaysingh/KineticScan_V1.git /home/ubuntu/KineticScan_V1
    cd /home/ubuntu/KineticScan_V1
fi

# 4. Setup Environment
echo "[4/6] Setting up environment variables..."
cat <<EOF > .env
AGENT_MODE=DEACTIVATED
EOF

# 5. Build and Run Docker Compose
echo "[5/6] Building and starting Docker containers..."
sudo docker compose -f docker-compose.prod.yml build
sudo docker compose -f docker-compose.prod.yml up -d

# 6. Configure Nginx and SSL
echo "[6/6] Configuring Nginx Reverse Proxy..."
cat <<EOF | sudo tee /etc/nginx/sites-available/kineticscan
server {
    server_name kineticscan.skyber.dev;

    location / {
        proxy_pass http://localhost:3005;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
        
        # SSE specific configs
        proxy_set_header Connection '';
        chunked_transfer_encoding off;
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 24h;
    }
}
EOF

sudo ln -sf /etc/nginx/sites-available/kineticscan /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx

echo "Requesting SSL Certificate from Let's Encrypt..."
sudo certbot --nginx -d kineticscan.skyber.dev --non-interactive --agree-tos -m mrajaysingh8957@gmail.com

echo "==========================================="
echo "   DEPLOYMENT COMPLETE!"
echo "   https://kineticscan.skyber.dev"
echo "==========================================="
