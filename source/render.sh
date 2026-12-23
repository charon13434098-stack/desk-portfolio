#!/bin/bash
set -eu
cd "$(dirname "$0")"/../..
exec ../tools/blender-dl/blender-5.2.3-linux-x64/blender -b -t 4 --factory-startup --python-exit-code 1 -P desk-portfolio/source/scene.py -- "$@"
