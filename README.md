# Smart Traffic Signal Optimization

A smart traffic management web app that uses machine learning and reinforcement-learning-inspired logic to recommend optimal green-light timing based on real-time traffic density.

## Features
- Real-time traffic signal optimization dashboard
- Lane priority recommendation engine
- Emergency vehicle priority mode
- Live traffic analytics chart
- Responsive modern UI
- Flask backend API
- Model training and simulation modules for DQN-based logic

## Tech Stack
- Python
- Flask
- PyTorch
- Gymnasium
- Chart.js
- HTML/CSS/JavaScript

## Project Structure
- `app.py` — Flask app and API routes
- `templates/` — dashboard HTML
- `static/` — CSS and JS assets
- `tests/` — validation tests
- `dqn_agent.py` — reinforcement learning agent logic
- `traffic_env.py` — simulation environment
- `train.py` — model training script
- `requirements.txt` — Python dependencies

## Local setup
```bash
python -m pip install -r requirements.txt
python app.py
```
Then open:
```text
http://localhost:5000
```

## Create a fresh GitHub repository
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

## Deploy on Render
1. Go to https://render.com
2. Click New → Web Service
3. Connect your GitHub repository
4. Use the following values:
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `gunicorn app:app --bind 0.0.0.0:$PORT`
5. Deploy the service

## Deployment note
This project is designed as a deployment-ready Flask app and is suitable for demonstration, learning, and smart-city prototype usage.

