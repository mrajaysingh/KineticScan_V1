# KineticScan - EC2 Production Deployment Guide

This guide details the complete process for deploying the KineticScan platform from scratch on a fresh AWS EC2 instance and linking it to the domain **kineticscan.skyber.dev**.

---

## 1. AWS EC2 Provisioning
1. Log into your AWS Console and navigate to **EC2**.
2. Click **Launch Instance**.
3. **Name**: `kineticscan-production`
4. **AMI**: Select **Ubuntu Server 24.04 LTS** (or 22.04 LTS).
5. **Instance Type**: Select `t3.medium` or higher (The scanner engines require decent RAM to run concurrently without crashing).
6. **Key Pair**: Create a new RSA key pair (e.g., `kineticscan-key.pem`) and download it.
7. **Network Settings**:
   - Auto-assign Public IP: Enable
   - Create Security Group allowing:
     - **SSH** (Port 22) from Anywhere
     - **HTTP** (Port 80) from Anywhere
     - **HTTPS** (Port 443) from Anywhere
8. **Storage**: Allocate at least **30 GB gp3** storage (Docker images and scanner telemetry take space).
9. Click **Launch**.

---

## 2. DNS Configuration
Before configuring SSL on the server, your domain must point to the EC2 instance.
1. In the EC2 console, go to **Elastic IPs** and allocate a new Elastic IP address.
2. Select the IP -> **Actions** -> **Associate Elastic IP address** -> Choose your new EC2 instance.
3. Note this Elastic IP (e.g., `203.0.113.45`).
4. Log into your Domain Registrar or Route 53 (for `skyber.dev`).
5. Create an **A Record**:
   - **Name**: `kineticscan`
   - **Value**: `<Your-Elastic-IP>`
   - **TTL**: 300 seconds

---

## 3. Server Initialization
SSH into your fresh EC2 instance:
```bash
ssh -i /path/to/kineticscan-key.pem ubuntu@kineticscan.skyber.dev
```

Update the package lists and install essential tools:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx certbot python3-certbot-nginx
```

---

## 4. Install Docker & Docker Compose
Install the official Docker Engine:
```bash
# Add Docker's official GPG key:
sudo apt-get update
sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Add the repository to Apt sources:
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update

# Install Docker
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Allow the 'ubuntu' user to run docker commands without sudo
sudo usermod -aG docker ubuntu
```
*(Note: You will need to logout and log back into SSH for the `usermod` group change to take effect).*

---

## 5. Clone and Configure the Application
Once logged back in, clone your repository (or upload it via SCP):
```bash
git clone <your-repository-url> kineticscan
cd kineticscan
```

Create a production environment file:
```bash
cp apps/web/.env.example .env
# Edit the .env file and add your production secrets, agent keys, etc.
nano .env
```
Ensure `AGENT_MODE=DEACTIVATED` is set in the `.env` unless you intend to run Active Beast Mode payloads against your own infrastructure!

---

## 6. Launch the Application Stack
The repository contains a multi-container architecture (Web Frontend, PostgreSQL, Redis, and the Scanner Engine Worker) orchestrated by `docker-compose.prod.yml`.

Launch the stack in detached mode:
```bash
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d
```
Verify all containers are running:
```bash
docker ps
```
*You should see 4 containers running: `web`, `scanner-worker`, `redis`, and `db`.*
*The `web` container binds to internal port `3000`.*

---

## 7. Configure Nginx Reverse Proxy
We will use Nginx to securely proxy port 443 (HTTPS) traffic down to the Next.js container on port 3000.

Create an Nginx configuration file:
```bash
sudo nano /etc/nginx/sites-available/kineticscan
```

Paste the following configuration:
```nginx
server {
    server_name kineticscan.skyber.dev;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        # Specific configurations for SSE streaming logs to avoid buffering timeouts
        proxy_set_header Connection '';
        chunked_transfer_encoding off;
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 24h;
    }
}
```

Enable the site and restart Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/kineticscan /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

---

## 8. Secure with SSL (Let's Encrypt)
Run Certbot to automatically fetch and configure a free SSL certificate for your domain.

```bash
sudo certbot --nginx -d kineticscan.skyber.dev
```
- Provide an admin email address.
- Agree to the Terms of Service.
- Certbot will automatically modify your Nginx configuration to enforce HTTPS.

---

## 9. Verification
Your platform is now live!
1. Navigate to **https://kineticscan.skyber.dev** in your browser.
2. The UI should load securely.
3. Test a passive scan to verify that the scanner worker queue, database, and Server-Sent Events (SSE) streaming logs are all routing perfectly through the Nginx proxy.

> [!TIP]
> **Logs & Maintenance:**
> - To view Next.js logs: `docker logs -f kineticscan-web-1`
> - To view Scanner Engine logs: `docker logs -f kineticscan-scanner-worker-1`
> - To update the app after git pull: `docker compose -f docker-compose.prod.yml up -d --build`
