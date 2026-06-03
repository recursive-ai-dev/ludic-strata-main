#!/bin/bash

# Binary Build Script for Ludic Strata Engine
# This script builds the project and packages it into multiple binary formats

set -e

echo "========================================"
echo "Ludic Strata Engine - Binary Build Script"
echo "========================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}Error: npm is not installed${NC}"
    exit 1
fi

# Install dependencies
echo -e "${YELLOW}Installing dependencies...${NC}"
npm install

# Build the project
echo -e "${YELLOW}Building the project...${NC}"
npm run build

# Create output directory
mkdir -p dist/binaries

# Build binaries based on platform
echo -e "${YELLOW}Building desktop binaries...${NC}"

# Detect current platform
OS="$(uname -s)"
case "${OS}" in
    Linux*)
        echo -e "${GREEN}Building Linux binaries (.deb, .rpm, .AppImage, .tar.gz)${NC}"
        npx electron-builder --linux
        ;;
    Darwin*)
        echo -e "${GREEN}Building macOS binaries (.dmg, .zip)${NC}"
        npx electron-builder --mac
        ;;
    MINGW*|MSYS*|CYGWIN*)
        echo -e "${GREEN}Building Windows binaries (.exe, .zip)${NC}"
        npx electron-builder --win
        ;;
    *)
        echo -e "${RED}Unsupported platform: ${OS}${NC}"
        echo "Attempting to build for all platforms..."
        npx electron-builder -mwl
        ;;
esac

# Also try to build for all platforms if on Linux (cross-compilation attempt)
if [ "${OS}" == "Linux" ]; then
    echo -e "${YELLOW}Attempting cross-platform builds...${NC}"
    
    # Build for Windows (requires Wine)
    if command -v wine &> /dev/null; then
        echo -e "${GREEN}Building Windows binaries (.exe, .zip)${NC}"
        npx electron-builder --win || echo -e "${YELLOW}Windows build skipped (Wine may not be fully configured)${NC}"
    else
        echo -e "${YELLOW}Skipping Windows build (Wine not installed)${NC}"
    fi
    
    # Build for macOS (requires additional setup)
    echo -e "${YELLOW}macOS builds require macOS environment - skipping${NC}"
fi

echo ""
echo -e "${GREEN}========================================"
echo "Build complete!"
echo "========================================${NC}"
echo ""
echo "Binaries are located in: dist/binaries/"
echo ""
echo "Available binary formats:"
echo "  - Linux: .deb, .rpm, .AppImage, .tar.gz"
echo "  - Windows: .exe (NSIS installer), .zip"
echo "  - macOS: .dmg, .zip"
echo ""
