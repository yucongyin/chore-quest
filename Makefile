.PHONY: install dev build docker-up docker-down logs

install:
	cd backend && npm install
	cd frontend && npm install

dev:
	@echo "Starting backend + frontend in parallel..."
	@(cd backend && npm run dev) & (cd frontend && npm run dev) & wait

build:
	cd frontend && npm run build

docker-up:
	docker compose up -d --build
	@echo "\n✅ ChoreQuest is running at http://localhost:3001"

docker-down:
	docker compose down

logs:
	docker compose logs -f
