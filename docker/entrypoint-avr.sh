#!/bin/bash
set -e

echo "Starting SerialFlow AVR Simulator backend (AVR-only)..."
uvicorn app.main:app --host 127.0.0.1 --port 8001 --workers 1 &
UVICORN_PID=$!

# Wait briefly for uvicorn to bind
sleep 1

echo "Starting Nginx on port 80..."
nginx -g "daemon off;" &
NGINX_PID=$!

wait -n $UVICORN_PID $NGINX_PID
EXIT_CODE=$?

echo "Process exited (code $EXIT_CODE) — shutting down container"
kill $UVICORN_PID $NGINX_PID 2>/dev/null || true
wait $UVICORN_PID $NGINX_PID 2>/dev/null || true
exit $EXIT_CODE
