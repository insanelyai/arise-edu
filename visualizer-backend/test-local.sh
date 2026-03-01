#!/bin/bash

echo "Testing local deployment..."

source venv/bin/activate

export OPENAI_API_KEY="your-key-here"
export PORT=5000

python app.py &
SERVER_PID=$!

sleep 3

echo "Testing health endpoint..."
curl -X GET http://localhost:5000/health

echo -e "\n\nTesting animation generation..."
curl -X POST http://localhost:5000/generate-animation \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Simple circle animation"}'

kill $SERVER_PID

echo -e "\n\nLocal test completed!"
