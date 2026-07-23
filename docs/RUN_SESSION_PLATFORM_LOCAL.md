# Run Session Platform locally

Terminal 1:

```sh
cd /Users/sandra/Desktop/PYTHON-Tennis-Ai-Vision-v2-integration
git switch main
git pull --ff-only
docker compose -f infrastructure/session-platform/compose.yml up -d --build
```

Terminal 2:

```sh
cd /Users/sandra/Desktop/TennisWebAI
npm ci
npm run dev -- --open
```

Use `.env.example`; do not copy real credentials into Web configuration.

- Web: `http://localhost:5173`
- API: `http://localhost:8000`
- Swagger: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- MinIO Console: `http://localhost:9001`
