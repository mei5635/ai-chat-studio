@echo off
chcp 65001 >nul
cd /d "%~dp0"
title AI Chat Studio

set "NODE_EXE="
for /f "delims=" %%N in ('where node.exe 2^>nul') do if not defined NODE_EXE set "NODE_EXE=%%N"
if not defined NODE_EXE set "NODE_EXE=%CODEX_MCP_NODE_PATH%"
if not defined NODE_EXE set "NODE_EXE=C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe"

if not exist "%NODE_EXE%" (
  echo Node.js was not found.
  echo Please send a screenshot of this window.
  pause
  exit /b 1
)
if not exist "node_modules\vite\bin\vite.js" (
  echo Project packages were not found.
  echo Please send a screenshot of this window.
  pause
  exit /b 1
)

echo Starting AI Chat Studio...
echo When the Local address appears, open http://localhost:5174 in your browser.
echo Keep this window open while using the website.
echo.
"%NODE_EXE%" "%CD%\node_modules\vite\bin\vite.js" --host 0.0.0.0 --port 5174 --strictPort
echo.
echo The website server stopped. Please send a screenshot of this window.
pause
