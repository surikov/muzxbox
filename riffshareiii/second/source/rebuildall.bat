rem echo %cd%
echo mzxbx
call tsc -p .\mzxbx\mzxbxlib
echo tilelevel
call tsc -p .\tilelevel\tilelevelsrc
echo application
call tsc -p .\application
cd plugins
call .\rebuildplugins.bat
rem call javascript-obfuscator ..\minium\js\mzxbxlib.js --output ..\minium\js\mzxbxlib.js
rem del ..\minium\js\mzxbxlib.js.map
rem del ..\minium\js\mzxbxlib.d.ts
pause
rem npm install -g javascript-obfuscator

tsc -p ./mzxbx/mzxbxlib
tsc -p ./tilelevel/tilelevelsrc
tsc -p ./application
tsc -p ./plugins/catalog
tsc -p ./plugins/actions/alphaTabImport
tsc -p ./plugins/actions/cleanmidilist
tsc -p ./plugins/actions/minium.baredit
tsc -p ./plugins/actions/minium.harmony
tsc -p ./plugins/actions/minium.writer
tsc -p ./plugins/actions/miniumshare
tsc -p ./plugins/filters/minium.compressor/audio
tsc -p ./plugins/filters/minium.compressor/ui
tsc -p ./plugins/filters/minium.equalizer/audio
tsc -p ./plugins/filters/minium.equalizer/ui
tsc -p ./plugins/filters/minium.fader/audio
tsc -p ./plugins/filters/minium.fader/ui
tsc -p ./plugins/filters/minium.reverberator/audio
tsc -p ./plugins/filters/minium.reverberator/ui
tsc -p ./plugins/loopers/minium.loop/audio
tsc -p ./plugins/loopers/minium.loop/ui
tsc -p ./plugins/performers/dx7minium/synth
tsc -p ./plugins/performers/dx7minium/ui
tsc -p ./plugins/performers/minium.pitch/audio
tsc -p ./plugins/performers/minium.pitch/gui
tsc -p ./plugins/samplers/minium.percussion/drm
tsc -p ./plugins/samplers/minium.percussion/gui
tsc -p ./plugins/samplers/tr808/ui
tsc -p ./plugins/samplers/tr808/plugin
