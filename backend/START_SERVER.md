# How to Start the Backend Server

## Option 1: Using Python directly (Recommended)

Open a terminal/command prompt in the `backend` folder and run:

```bash
python main.py
```

Or:

```bash
python start_server.py
```

## Option 2: Using uvicorn directly

```bash
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Option 3: Using the batch file (Windows)

Double-click `start_server.bat` or run:

```bash
start_server.bat
```

## Expected Output

When the server starts successfully, you should see:

```
INFO:     Started server process [XXXX]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

## Verify Server is Running

1. Open your browser and visit: http://localhost:8000
2. Check API docs: http://localhost:8000/docs
3. Test health endpoint: http://localhost:8000/api/health

## Troubleshooting

### Port 8000 already in use
If you get an error that port 8000 is already in use, change the port:

```bash
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8001
```

Then update your frontend to use port 8001.

### Import errors
Make sure all dependencies are installed:

```bash
pip install -r requirements.txt
```

### Database errors
The database will be created automatically when you first run the server. Make sure you have write permissions in the backend folder.

## Server URLs

- **API Base URL:** http://localhost:8000
- **API Documentation:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/api/health
- **Root Endpoint:** http://localhost:8000/

## Stopping the Server

Press `CTRL+C` in the terminal where the server is running.

