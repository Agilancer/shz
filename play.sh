#!/bin/sh
# Mac and Linux: sh play.sh
cd "$(dirname "$0")" && exec node server.js --open
