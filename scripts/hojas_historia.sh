# hojas.sh prefijo t1 t2 ... -> prefijo1.jpg, prefijo2.jpg (6 por hoja)
cd /home/claude/cartografia-del-poder/remotion; pre=$1; shift; D=$(mktemp -d)
[ -n "$REB" ] && rm -rf /tmp/bun; [ -d /tmp/bun ] || npx remotion bundle src/historia-root.jsx --out-dir /tmp/bun >/tmp/bun.log 2>&1 || tail -20 /tmp/bun.log
B=$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
i=0; for t in "$@"; do i=$((i+1)); echo "$t $(printf %02d $i)"; done | xargs -P 4 -L 1 sh -c 'npx remotion still /tmp/bun Historia '$D'/$1.jpeg --frame=$(python3 -c "print(int($0*30))") --scale=0.36 --image-format=jpeg --browser-executable='$B' >'$D'/$1.log 2>&1 || tail -5 '$D'/$1.log'
ls $D/*.jpeg | wc -l; ffmpeg -v error -y -pattern_type glob -i "$D/*.jpeg" -vf "tile=3x4:padding=4" $pre%d.jpg
