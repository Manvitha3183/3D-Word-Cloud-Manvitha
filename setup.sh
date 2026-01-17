#!/bin/bash

# 3D Word Cloud Setup Script
# This script installs all dependencies and starts both servers

set -e  # Exit on error

echo "================================================"
echo "  3D Word Cloud - Setup & Installation"
echo "================================================"
echo ""

# Check if Python 3 is installed
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed. Please install Python 3.10 or higher."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js 18 or higher."
    exit 1
fi

echo "✓ Python 3 found: $(python3 --version)"
echo "✓ Node.js found: $(node --version)"
echo ""

# Setup Backend
echo "📦 Setting up backend..."
cd backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "  Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment and install dependencies
echo "  Installing Python dependencies..."
source venv/bin/activate
pip install -q -r requirements.txt
echo "  ✓ Backend dependencies installed"

cd ..

# Setup Frontend
echo ""
echo "📦 Setting up frontend..."
cd frontend

echo "  Installing Node dependencies..."
npm install --silent
echo "  ✓ Frontend dependencies installed"

cd ..

echo ""
echo "================================================"
echo "  ✅ Setup Complete!"
echo "================================================"
echo ""
echo "Starting servers..."
echo ""

# Start both servers concurrently
trap 'kill 0' EXIT  # Kill all background processes on exit

# Start backend
echo "🚀 Starting backend server on http://127.0.0.1:8000"
cd backend
source venv/bin/activate
uvicorn app.main:app --reload &
BACKEND_PID=$!

cd ..

# Wait a moment for backend to start
sleep 3

# Start frontend
echo "🚀 Starting frontend server on http://localhost:5173"
cd frontend
npm run dev &
FRONTEND_PID=$!

cd ..

echo ""
echo "================================================"
echo "  🎉 Both servers are running!"
echo "================================================"
echo ""
echo "  Backend API:  http://127.0.0.1:8000"
echo "  Frontend App: http://localhost:5173"
echo "  API Docs:     http://127.0.0.1:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID