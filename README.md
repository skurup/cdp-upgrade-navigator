# Cursor-ready: Dynamic Upgrade Path Navigator

A **Python Flask + React + Tailwind** project for planning Cloudera CDP upgrade paths. The project has been converted from a pure React application to use Python for the backend logic while keeping the React frontend.

## Architecture

- **Backend**: Python Flask API serving upgrade path logic and compatibility data
- **Frontend**: React application with Tailwind CSS for the user interface
- **Communication**: RESTful API calls between frontend and backend

## Prerequisites

- Python 3.8+ 
- Node.js 16+ and npm
- Git

## Quick Start

### 1. Install Dependencies

```bash
# Install Python dependencies
pip install -r requirements.txt

# Install Node.js dependencies
npm install
```

### 2. Run the Application

#### Option A: Run Both Backend and Frontend Together
```bash
npm run dev:full
```

This will start both the Python backend (port 5000) and React frontend (port 5173) concurrently.

#### Option B: Run Separately

**Terminal 1 - Python Backend:**
```bash
npm run dev:backend
# or
python run_backend.py
```

**Terminal 2 - React Frontend:**
```bash
npm run dev:frontend
# or
npm run dev
```

### 3. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5001
- **Health Check**: http://localhost:5001/api/health

## Project Structure

```
├── app.py                 # Python Flask backend
├── run_backend.py         # Python backend startup script
├── requirements.txt       # Python dependencies
├── src/
│   ├── App.jsx           # Main React component
│   ├── services/
│   │   └── api.js        # API service layer
│   └── ...
├── package.json           # Node.js dependencies and scripts
└── vite.config.js         # Vite configuration with API proxy
```

## API Endpoints

The Python backend provides these REST endpoints:

- `GET /api/health` - Health check
- `GET /api/compatibility` - Get compatibility matrix data
- `POST /api/paths` - Calculate upgrade paths
- `GET /api/family-versions/<family>` - Get versions for a platform family
- `GET /api/family-manager/<family>` - Get manager for a platform family
- `POST /api/current-cm-list` - Get compatible CM versions
- `POST /api/choose-target-cm` - Auto-select target CM version
- `POST /api/normalize-os` - Normalize OS name/version
- `POST /api/compare-runtime` - Compare runtime versions
- `POST /api/find-inplace-path` - Find in-place upgrade path

## Development

### Backend Development

The Python backend contains all the upgrade path logic:
- Compatibility matrices for CDP versions
- OS and database compatibility checks
- Upgrade path calculations
- Risk assessment

### Frontend Development

The React frontend provides:
- User interface for configuration
- Real-time path calculation
- Progress tracking
- Export functionality

### API Proxy

Vite is configured to proxy `/api/*` requests to the Python backend during development, so the frontend can make API calls to `/api/health` and they'll be forwarded to `http://localhost:5001/api/health`.

## Testing

The application includes built-in tests accessible through the UI:
1. Navigate to "Review & Tests" step
2. Click "Run Tests" to execute validation tests
3. Tests verify path finding, compatibility checks, and business logic

## Production Deployment

For production deployment:

1. **Backend**: Deploy the Python Flask app to your preferred hosting service
2. **Frontend**: Build the React app with `npm run build` and serve the static files
3. **API Configuration**: Update the API base URL in `src/services/api.js` to point to your production backend

## Troubleshooting

### Backend Connection Issues

If the frontend shows connection errors:

1. Ensure the Python backend is running: `python run_backend.py`
2. Check the backend is accessible: `curl http://localhost:5001/api/health`
3. Verify no firewall/port conflicts on port 5001

### Frontend Build Issues

If the frontend fails to build:

1. Clear node_modules: `rm -rf node_modules && npm install`
2. Check Node.js version compatibility
3. Verify all dependencies are installed

### Port Conflicts

If you encounter "Address already in use" errors:

1. Check for running processes: `lsof -i :5001` or `lsof -i :5173`
2. Kill conflicting processes: `pkill -f "python.*run_backend"` or `pkill -f "vite"`
3. Clear Python cache: `find . -name "*.pyc" -delete` and `find . -name "__pycache__" -type d -exec rm -rf {} +`

## Features

### Multi-Platform Support

- **CDH (Cloudera Distribution of Hadoop)**: Full support for CDH 5.16.x through 6.3.4
  - Automatic Cloudera Manager version detection
  - Upgrade path guidance (CDH 6.3.4+ directly upgradeable to CDP)
  - CDH-specific upgrade tasks and validation
  
- **HDP (Hortonworks Data Platform)**: Enhanced support for HDP 2.6.5 through 3.1.5
  - Automatic Ambari version detection and management
  - Upgrade path guidance (HDP 3.1.5+ directly upgradeable to CDP)
  - HDP-specific upgrade tasks and validation
  
- **CDP Base**: On-premises CDP Private Cloud Base
  - Versions 7.1.x and 7.3.1 support
  - JDK compatibility checks (JDK 8, 11, 17)
  - OS compatibility validation (RHEL 7/8/9, SLES 12/15, Ubuntu 18/20/22)
  
- **CDP Public Cloud**: Cloud-native CDP services
  - Versions 7.2.x and 7.3.1 support
  - Cloud-specific deployment guidance
  - Service-specific documentation links

### Smart Path Finding & Validation

- **Automatic Upgrade Path Calculation**: Real-time path computation based on source/target selection
- **Version Compatibility Validation**: Strict version ordering and upgrade path validation
- **Risk Assessment**: OS compatibility, version validation, dependency checks
- **Smart CM Selection**: Automatic Cloudera Manager version selection based on JDK requirements

### Enhanced User Experience

- **Dynamic Form Fields**: Platform-specific fields appear/disappear based on selection
- **Real-time Validation**: Immediate feedback on upgrade path feasibility
- **Progress Tracking**: Task checklist with export functionality (CSV)
- **Platform-Specific Documentation**: Dynamic links based on selected platforms and versions

### Upgrade Task Management

- **Platform-Specific Tasks**: Different task sets for HDP, CDH, and CDP platforms
- **Progress Calculation**: Overall progress including platform-specific upgrade tasks
- **Task Status Management**: Checkbox-based task completion tracking
- **Export Functionality**: Download task lists as CSV for project management

### Documentation & Resources

- **Dynamic Documentation Links**: Platform and version-specific documentation
- **Migration Guides**: Direct links to official Cloudera migration documentation
- **Support Lifecycle**: Links to Cloudera support policies and lifecycle information
- **Best Practices**: Platform-specific migration best practices and troubleshooting

## Recent Enhancements

### CDH Support (Latest)
- Complete CDH platform integration with Cloudera Manager version management
- CDH 6.3.4+ direct upgrade path to CDP
- Lower CDH versions require intermediate upgrade to 6.3.4
- CDH-specific upgrade tasks and validation messages

### HDP Improvements
- Enhanced HDP version matrix with Ambari compatibility
- HDP 3.1.5+ direct upgrade path to CDP
- Lower HDP versions require intermediate upgrade to 3.1.5
- HDP-specific upgrade tasks and validation messages

### Form Restructuring
- Left/right column layout for better organization
- Source Configuration (left) and Target Configuration (right)
- Platform-specific field visibility and validation
- Improved user experience and form flow

### Enhanced Validation
- Strict version ordering for same-family upgrades
- Real-time compatibility checking
- Detailed error reporting with debug information
- Platform-specific upgrade readiness assessment

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is a prototype for educational and demonstration purposes.
