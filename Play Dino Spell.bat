@echo off
cd /d "%~dp0"
echo Starting Dino Spell Hatchery on http://127.0.0.1:8765/ ...
echo Keep this window open while playing (needed for microphone voice spelling).
echo Close this window when you are done!
start "" cmd /c "timeout /t 1 /nobreak >nul && start http://127.0.0.1:8765/"
python -m http.server 8765 --bind 127.0.0.1
pause
