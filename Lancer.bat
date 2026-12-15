@echo off
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js n est pas installe. Telecharge-le sur https://nodejs.org puis relance ce fichier.
  pause
  exit /b
)
where git >nul 2>nul
if not errorlevel 1 (
  echo Recherche d une mise a jour de Journey...
  git pull --ff-only
)
if not exist "node_modules\electron\dist\electron.exe" (
  echo Premiere installation, ca peut prendre une ou deux minutes...
  call npm install
)
if not exist "node_modules\electron\dist\electron.exe" (
  if exist "node_modules\electron\install.js" (
    echo Electron ne s est pas telecharge, nouvel essai...
    call node node_modules\electron\install.js
  )
)
if not exist "node_modules\electron\dist\electron.exe" (
  echo.
  echo Echec : Electron n a pas pu etre installe. Copie le texte de cette fenetre et envoie-le.
  pause
  exit /b
)
start "" "node_modules\electron\dist\electron.exe" .
