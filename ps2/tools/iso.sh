#!/bin/bash
# monta o disco: iso.sh [script inicial] [saida.iso]. Precisa de Node 26, Python 3 e "npm ci" nesta pasta (ps2)
set -e
cd "$(dirname "$0")/.."; PY=python3; $PY -c "" 2>/dev/null || PY=python; rm -rf disc; mkdir -p disc; find dados -type f ! -name "LEIA*" -exec cp {} disc/ ";"
$PY -I tools/conserta_motor.py motor/athena.elf motor/athena_video.elf
node --expose-internals tools/build_code.mjs; [ -n "$SEMCAR" ] || node --expose-internals tools/build_car.mjs
cp "motor/${ELF:-athena_video.elf}" disc/ATHA_000.01
printf 'BOOT2 = cdrom0:\\ATHA_000.01;1\r\nVER = 1.00\r\nVMODE = NTSC\r\n' > disc/SYSTEM.CNF
printf "boot_logo = false\ndark_mode = true\ndefault_script = \"main.js\"\naudsrv = true\n" > disc/athena.ini
if [ "${1:-main.js}" != main.js ]; then cp "disc/$1" disc/main.js; fi
$PY -I tools/make_iso.py disc "${2:-volei_ps2.iso}" VOLEI3D
