#!/bin/bash

# Visual Header
echo ""
echo "========================================================"
echo " Starting Mori: Forest Spirit AI (Linux Mint)"
echo "========================================================"
echo ""

# Function to check if a command exists
check_command() {
    if ! command -v "$1" &> /dev/null; then
        echo "Error: '$1' is not installed or not in your PATH."
        exit 1
    fi
}

# Check for required tools
echo "[Checking Dependencies...]"
check_command ollama
check_command npm
check_command curl

# Cleanup function to kill background processes on exit
cleanup() {
    echo ""
    echo "Shutting down Mori..."
    if [ -n "$OLLAMA_PID" ]; then
        # Check if the process is still running before trying to kill it
        if kill -0 "$OLLAMA_PID" 2>/dev/null; then
            echo "Stopping local Ollama instance (PID: $OLLAMA_PID)..."
            kill "$OLLAMA_PID" 2>/dev/null || true
        fi
    fi
}

# Trap signals to run cleanup
trap cleanup SIGINT SIGTERM EXIT

# 1. Stop any background instances of Ollama to prevent conflicts
echo "[1/4] Configuring Local AI Brain..."
pkill ollama 2>/dev/null || true
sleep 1

# 2. Start Ollama with CORS enabled (Allows browser access)
export OLLAMA_ORIGINS="*"
echo "[2/4] Starting Ollama Server..."
ollama serve > /dev/null 2>&1 &
OLLAMA_PID=$!

# Wait for Ollama to be ready
echo "Waiting for Ollama to wake up..."
MAX_RETRIES=30
count=0
while ! curl -s http://localhost:11434/ > /dev/null; do
    sleep 1
    count=$((count+1))
    if [ $count -ge $MAX_RETRIES ]; then
        echo "Error: Ollama failed to start within $MAX_RETRIES seconds."
        exit 1
    fi
done
echo "Ollama is ready!"

# 3. Check for dependencies
if [ ! -d "node_modules" ]; then
    echo "[3/4] First run detected. Installing libraries..."
    echo " (This may take a minute...)"
    npm install
else
    echo "[3/4] Libraries found."
fi

# 4. Launch the App
echo "[4/4] Launching Mori..."
echo ""
echo ">> Mori is running! Press Ctrl+C to stop."
echo ">> If the browser doesn't open, go to: http://localhost:5173"
echo ""

# --open tries to launch your default browser (Firefox/Chrome)
npm run dev -- --open
