#!/bin/bash

echo "🚀 Starting Upgrade Path Navigator (Python + React)"
echo "=================================================="

# Function to cleanup background processes on exit
cleanup() {
    echo "🛑 Shutting down services..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

echo "🐍 Starting Python backend on port 5000..."
python3 run_backend.py &
BACKEND_PID=$!

echo "⏳ Waiting for backend to start..."
sleep 3

echo "🔍 Testing backend health..."
if curl -s http://localhost:5000/api/health > /dev/null; then
    echo "✅ Backend is healthy!"
else
    echo "❌ Backend failed to start"
    exit 1
fi

echo "⚛️  Starting React frontend on port 5173..."
npm run dev &
FRONTEND_PID=$!

echo "⏳ Waiting for frontend to start..."
sleep 5

echo "🔍 Testing frontend..."
if curl -s http://localhost:5173 > /dev/null; then
    echo "✅ Frontend is running!"
else
    echo "❌ Frontend failed to start"
    exit 1
fi

echo ""
echo "🎉 Both services are running successfully!"
echo "📱 Frontend: http://localhost:5173"
echo "🔧 Backend API: http://localhost:5000"
echo "🏥 Health Check: http://localhost:5000/api/health"
echo ""
echo "Press Ctrl+C to stop both services"

# Wait for both processes
wait

