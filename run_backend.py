#!/usr/bin/env python3
"""
Startup script for the Upgrade Path Navigator Flask backend
"""
import os
import sys
from app import app

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    debug = os.environ.get('FLASK_ENV') == 'development'
    
    print(f"🚀 Starting Upgrade Path Navigator API on port {port}")
    print(f"📚 API Documentation available at http://localhost:{port}/api/health")
    print(f"🔧 Debug mode: {debug}")
    
    app.run(debug=debug, host='0.0.0.0', port=port)
