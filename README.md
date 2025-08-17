# Customer Call Transcript Analysis Tool

A full-stack application for analyzing customer call transcripts with sentiment analysis, emotion detection, and topic classification.

## Project Structure

The project consists of two main components:

- `frontend/`: React-based web interface built with Vite, TypeScript, and shadcn-ui
- `backend/`: FastAPI-based Python server handling transcript analysis

## Prerequisites

- Node.js (recommended version 16+)
- Python 3.11+
- Git

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:

   ```sh
   cd backend
   ```

2. Create and activate a Python virtual environment:

   ```sh
   # Windows
   python -m venv venv
   .\venv\Scripts\activate

   # Linux/Mac
   python -m venv venv
   source venv/bin/activate
   ```

3. Install required Python packages:

   ```sh
   pip install -r requirements.txt
   ```

4. Set up ONNX Environment:

   ```sh
   # For CUDA-enabled GPU (recommended for faster inference)
   pip install onnxruntime-gpu

   # For CPU-only
   pip install onnxruntime

   # Verify ONNX installation
   python -c "import onnxruntime as ort; print('ONNX Runtime Version:', ort.__version__); print('Available Providers:', ort.get_available_providers())"
   ```

   Note: If using GPU, ensure you have CUDA toolkit installed and compatible with your GPU.

5. Set up ML Models:

   ```sh
   # This will download and convert all required models to ONNX format
   python setup_models.py
   ```

   This script will:

   - Download the required models from Hugging Face
   - Convert them to ONNX format for optimized inference
   - Save them in the appropriate directories under `backend/app/langgraph/nodes/`
   - Sets up the following models:
     - GoEmotions BERT model (monologg/bert-base-cased-goemotions-original) for emotion detection
     - BERTweet RoBERTa model for sentiment analysis
     - DistilBERT model for additional sentiment analysis
     - MiniLM BERT model for topic classification and similarity analysis

6. Start the backend server:
   ```sh
   uvicorn app.main:app --reload
   ```

The backend server will start at http://localhost:8000

### Frontend Setup

1. Navigate to the frontend directory:

   ```sh
   cd frontend
   ```

2. Install dependencies:

   ```sh
   npm install
   # or if using bun
   bun install
   ```

3. Start the development server:
   ```sh
   npm run dev
   # or with bun
   bun run dev
   ```

The frontend application will start at http://localhost:8080

## Features

- File Upload: Support for CSV transcript files
- Text Analysis:
  - Sentiment Analysis
  - Emotion Detection
  - Topic Classification
- Interactive Visualization:
  - Sentiment trends
  - Emotion distribution
  - Topic clusters
  - Custom prompt (not yet implemented)
- Data Filtering capabilities

## Technologies Used

### Frontend

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

### Backend

- FastAPI
- LangChain
- LangGraph
- Transformers
- PyTorch
- Pandas
- Scikit-learn
- SQLAlchemy

## Development

- The frontend code is in the `frontend/` directory
- The backend code is in the `backend/` directory
- API endpoints are defined in `backend/app/routers/`
- Analysis services are in `backend/app/services/`
- Visualization components are in `backend/app/visualization/`

## License

This project is licensed under the MIT License.
