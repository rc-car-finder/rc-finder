@echo off
set "N=%~dp0node.exe"
if not exist "%N%" set "N=node"
start "RC-Finder" /min "%N%" "%~dp0server.mjs"
