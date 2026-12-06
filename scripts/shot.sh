#!/bin/bash
# usage: shot.sh WIDTH HEIGHT PATH OUT
google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --window-size="${1},${2}" --virtual-time-budget=4000 --screenshot="$4" "http://localhost:3000$3" >/dev/null 2>&1
