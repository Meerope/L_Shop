@echo off
echo Starting L-Shop Project...

:: Проверка и установка зависимостей в корне
if not exist node_modules (
    echo [1/3] Installing root dependencies...
    call npm install
)

:: Проверка и установка зависимостей сервера
if not exist server\node_modules (
    echo [2/3] Installing server dependencies...
    cd server && call npm install && cd ..
)

:: Проверка и установка зависимостей клиента
if not exist client\node_modules (
    echo [3/3] Installing client dependencies...
    cd client && call npm install && cd ..
)

:: Инициализация БД
echo Initializing database...
cd server && npx tsx src/scripts/init-db.ts && cd ..

:: Запуск в новых окнах
start "L-Shop Server" cmd /c "cd server && npm run dev"
start "L-Shop Client" cmd /c "cd client && npm run dev"

echo Done. Both client and server should be running in separate windows.
pause
