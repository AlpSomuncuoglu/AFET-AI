@echo off
chcp 65001 >nul
title AFET-AI Kurulum ve Başlatma

cd /d "%~dp0"

echo ========================================
echo          AFET-AI KURULUM
echo ========================================
echo.

where py >nul 2>&1
if errorlevel 1 (
    echo HATA: Python bulunamadi.
    echo Lutfen Python 3.13 kurun.
    pause
    exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
    echo Sanal ortam olusturuluyor...
    py -3.13 -m venv .venv
    if errorlevel 1 (
        echo Python 3.13 ile sanal ortam olusturulamadi.
        pause
        exit /b 1
    )
)

echo.
echo Paketler yukleniyor...
".venv\Scripts\python.exe" -m pip install --upgrade pip

if exist "requirements.txt" (
    ".venv\Scripts\python.exe" -m pip install -r requirements.txt
    if errorlevel 1 (
        echo Paket kurulumu sirasinda hata olustu.
        pause
        exit /b 1
    )
) else (
    echo requirements.txt bulunamadi!
    pause
    exit /b 1
)

if not exist ".env" if exist ".env.example" (
    copy ".env.example" ".env" >nul
    echo .env dosyasi olusturuldu.
)

echo.
echo ========================================
echo Kurulum tamamlandi.
echo ========================================
echo.

if exist ".env" (
    echo Gemini API anahtarini kontrol etmek icin .env dosyasi aciliyor.
    start notepad ".env"
    echo API anahtarin varsa ilgili alana ekleyip kaydet.
    pause
)

echo.
echo Hangi uygulamayi baslatmak istiyorsun?
echo 1 - Ana uygulama (app.py)
echo 2 - Sesli ihbar uygulamasi (audio_demo.py)
echo.
choice /c 12 /n /m "Secimin: "

if errorlevel 2 (
    if exist "audio_demo.py" (
        ".venv\Scripts\python.exe" audio_demo.py
    ) else (
        echo audio_demo.py bulunamadi!
    )
) else (
    if exist "app.py" (
        ".venv\Scripts\python.exe" app.py
    ) else (
        echo app.py bulunamadi!
    )
)

echo.
echo Uygulama kapatildi.
pause