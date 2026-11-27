@echo off
cd /d "%~dp0"
start "" "http://localhost:4173/"
npm run preview -- --port 4173 --host 127.0.0.1
