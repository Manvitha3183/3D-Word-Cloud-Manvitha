# 3D Word Cloud Visualization

An interactive 3D word cloud that visualizes topics from news articles using React Three Fiber and FastAPI.

---

## Overview

This project analyzes news articles and creates an engaging 3D visualization of the most important topics and keywords. Users can input any article URL and watch as the topics emerge in an interactive 3D space. Additionally, the article summary can be played aloud, with background music pausing automatically during reading.

---

## Features

* Interactive 3D word cloud visualization of article topics
* Drag to rotate, scroll to zoom, hover for word details
* Supports any public news article URL
* Each word links to the source article
* Playable audio summary of the article
* Background music with automatic pause/resume during summary reading
* Sample URLs for quick testing

---

## Tech Stack

**Frontend:**

* TypeScript
* React
* React Three Fiber (Three.js for React)
* Vite

**Backend:**

* Python 3.10+
* FastAPI
* BeautifulSoup4 (web scraping)
* scikit-learn (topic modeling)
* NLTK (text processing)

---

## Setup & Installation

### Prerequisites

* Node.js 18+ and npm
* Python 3.10+
* pip

### Quick Start

Run the setup script from the root directory:

```bash
chmod +x setup.sh
./setup.sh
```

This will:

1. Install all frontend dependencies
2. Install all backend dependencies
3. Start both servers concurrently

The frontend will be available at `http://localhost:5173`
The backend API will be available at `http://localhost:8000`

### Manual Setup

If you prefer to set up manually:

**Backend:**

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

**Frontend:**

```bash
cd frontend
npm install
npm run dev
```

---

## Usage

1. Open the application in your browser
2. Enter a news article URL (or select from sample URLs)
3. Click "Analyze" to process the article
4. Interact with the 3D word cloud:

   * Drag to rotate
   * Scroll to zoom
   * Hover over words for details
5. Click the "Play Summary" button to have the article summary read aloud. Background music will automatically pause during reading and resume afterward.

---

## API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation.

### Endpoints

* `POST /analyze` - Analyze an article and return topic data

  * Request: `{ "url": "article_url" }`
  * Response: `{ "words": [{ "word": "topic", "weight": 0.8 }] }`

---

## Project Structure

```
3D-Word-Cloud-Manvitha/
├── frontend/          # React TypeScript application
├── backend/           # FastAPI Python application
├── setup.sh           # Setup script
└── README.md
```

---

## Development Notes

* The backend uses TF-IDF for keyword extraction and topic modeling
* The 3D visualization uses instanced rendering for performance
* Words are sized and positioned based on their relevance scores
* Background music and audio summary features enhance user engagement

---
