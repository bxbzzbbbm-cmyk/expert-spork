FROM node:18

# Install wget
RUN apt-get update && apt-get install -y wget

# Create working directory
WORKDIR /app

# Set environment variable
ENV PORT=5900

# Download server.js from GitHub (no COPY used)
RUN wget -O server.js https://raw.githubusercontent.com/bxbzzbbbm-cmyk/expert-spork/refs/heads/main/server.js

# Initialize npm and install dependency
RUN npm init -y && npm install @whiskeysockets/baileys

# Expose port
EXPOSE 5900

# Start server
CMD ["node", "server.js"]
