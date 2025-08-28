#!/bin/bash

echo "🎯 Dynamic Upgrade Path Navigator - Python + React Demo"
echo "========================================================"
echo ""

# Check if services are running
echo "🔍 Checking service status..."

# Check backend
if curl -s http://localhost:5000/api/health > /dev/null 2>&1; then
    echo "✅ Python Backend: Running on port 5000"
    BACKEND_STATUS="✅"
else
    echo "❌ Python Backend: Not running"
    BACKEND_STATUS="❌"
fi

# Check frontend
if curl -s http://localhost:5173 > /dev/null 2>&1; then
    echo "✅ React Frontend: Running on port 5173"
    FRONTEND_STATUS="✅"
else
    echo "❌ React Frontend: Not running"
    FRONTEND_STATUS="❌"
fi

echo ""

# Show API endpoints
if [ "$BACKEND_STATUS" = "✅" ]; then
    echo "🔧 Available API Endpoints:"
    echo "   • Health Check: http://localhost:5000/api/health"
    echo "   • Compatibility: http://localhost:5000/api/compatibility"
    echo "   • Path Calculation: http://localhost:5000/api/paths (POST)"
    echo ""
    
    # Test a simple API call
    echo "🧪 Testing API functionality..."
    RESPONSE=$(curl -s http://localhost:5000/api/health)
    if [ $? -eq 0 ]; then
        echo "✅ API Health Check: $RESPONSE"
    else
        echo "❌ API Health Check: Failed"
    fi
fi

# Show frontend access
if [ "$FRONTEND_STATUS" = "✅" ]; then
    echo ""
    echo "🌐 Frontend Access:"
    echo "   • Main Application: http://localhost:5173"
    echo "   • API Proxy Test: http://localhost:5173/api/health"
fi

echo ""
echo "📱 How to Use:"
echo "   1. Open http://localhost:5173 in your browser"
echo "   2. Navigate through the upgrade path workflow"
echo "   3. All calculations now happen via Python backend API"
echo "   4. Frontend provides the same user experience"

echo ""
echo "🔧 Development Commands:"
echo "   • Start both services: ./start.sh"
echo "   • Start backend only: python3 run_backend.py"
echo "   • Start frontend only: npm run dev"
echo "   • Test API: python3 test_api.py"

echo ""
echo "📚 Documentation:"
echo "   • README.md - Complete setup and usage instructions"
echo "   • MIGRATION_SUMMARY.md - Detailed migration information"

if [ "$BACKEND_STATUS" = "✅" ] && [ "$FRONTEND_STATUS" = "✅" ]; then
    echo ""
    echo "🎉 System Status: FULLY OPERATIONAL"
    echo "   Both Python backend and React frontend are running successfully!"
else
    echo ""
    echo "⚠️  System Status: PARTIALLY OPERATIONAL"
    echo "   Some services are not running. Use ./start.sh to start both services."
fi

echo ""
echo "========================================================"

