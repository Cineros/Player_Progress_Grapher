set -e

# ----- PATH SETUP -----
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

BACKEND_DIR="$PROJECT_ROOT/backend"
BACKEND_APP_DIR="$BACKEND_DIR/player_tracker"
VENV_DIR="$BACKEND_DIR/venv"

FRONTEND_DIR="$PROJECT_ROOT/frontend"

echo "[dev] Project root: $PROJECT_ROOT"
echo "[dev] Backend dir:  $BACKEND_DIR"
echo "[dev] Backend app:  $BACKEND_APP_DIR"
echo "[dev] Frontend dir: $FRONTEND_DIR"
echo

# ----- ENSURE BACKEND VENV -----
if [ ! -d "$VENV_DIR" ]; then
  echo "[dev] Backend venv not found at $VENV_DIR, creating..."
  python3 -m venv "$VENV_DIR"
fi

# ----- BACKEND: INSTALL REQUIREMENTS, CREATE SUPERUSER, RUNSERVER -----
echo "[dev] Starting Django backend..."

(
  cd "$BACKEND_APP_DIR"

  # Activate virtual environment
  echo "[dev] Activating virtualenv: $VENV_DIR"
  # shellcheck disable=SC1090
  source "$VENV_DIR/bin/activate"

  # Install backend requirements if requirements.txt exists
  if [ -f "$BACKEND_DIR/requirements.txt" ]; then
    echo "[dev] Installing backend requirements from backend/requirements.txt..."
    pip install -r "$BACKEND_DIR/requirements.txt"
  elif [ -f "$BACKEND_APP_DIR/requirements.txt" ]; then
    echo "[dev] Installing backend requirements from player_tracker/requirements.txt..."
    pip install -r "$BACKEND_APP_DIR/requirements.txt"
  else
    echo "[dev] No backend requirements.txt found, skipping pip install."
  fi

  # Ensure superuser exists
  echo "[dev] Ensuring Django superuser exists..."

  DJANGO_SUPERUSER_USERNAME="admin"
  DJANGO_SUPERUSER_EMAIL="admin@example.com"
  DJANGO_SUPERUSER_PASSWORD="admin123"

  python manage.py shell <<END
from django.contrib.auth import get_user_model
User = get_user_model()

username = "$DJANGO_SUPERUSER_USERNAME"
email = "$DJANGO_SUPERUSER_EMAIL"
password = "$DJANGO_SUPERUSER_PASSWORD"

if not User.objects.filter(username=username).exists():
    User.objects.create_superuser(username=username, email=email, password=password)
    print("Created superuser:", username)
else:
    print("Superuser already exists:", username)
END

  echo "[dev] Running Django dev server at http://localhost:8000 ..."
  python manage.py runserver 0.0.0.0:8000
) &
BACKEND_PID=$!

# ----- CELERY WORKER + BEAT -----
echo "[dev] Starting Celery worker + beat..."

(
  cd "$BACKEND_APP_DIR"

  # Activate virtual environment
  echo "[dev] Activating virtualenv for Celery: $VENV_DIR"
  # shellcheck disable=SC1090
  source "$VENV_DIR/bin/activate"

  # Celery will use broker/backend from Django settings
  celery -A player_tracker worker -B -l info
) &
CELERY_PID=$!

# ----- FRONTEND: INSTALL DEPS & START -----
echo "[dev] Starting React frontend..."

(
  cd "$FRONTEND_DIR"

  # Install frontend dependencies if node_modules doesn't exist
  if [ ! -d "node_modules" ]; then
    echo "[dev] Installing frontend dependencies (npm install)..."
    npm install
  else
    echo "[dev] node_modules already present, skipping npm install."
  fi

  echo "[dev] Running React dev server at http://localhost:3000 ..."
  npm start
) &
FRONTEND_PID=$!

# ----- CLEAN SHUTDOWN HANDLER -----
cleanup() {
  echo
  echo "[dev] Shutting down dev environment..."

  if ps -p $BACKEND_PID > /dev/null 2>&1; then
    echo "[dev] Stopping backend (PID $BACKEND_PID)"
    kill $BACKEND_PID || true
  fi

  if ps -p $CELERY_PID > /dev/null 2>&1; then
    echo "[dev] Stopping Celery (PID $CELERY_PID)"
    kill $CELERY_PID || true
  fi

  if ps -p $FRONTEND_PID > /dev/null 2>&1; then
    echo "[dev] Stopping frontend (PID $FRONTEND_PID)"
    kill $FRONTEND_PID || true
  fi

  echo "[dev] Done."
}

trap cleanup EXIT

# ----- WAIT UNTIL CTRL+C -----
wait