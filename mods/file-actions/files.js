// Only fixed programs go through sh. Paths are positional arguments.
export const INSPECT = [
  'describe() {',
  '  [ -e "$1" ] || return 1',
  '  if [ -L "$1" ]; then kind=link',
  '  elif [ -d "$1" ]; then kind=folder',
  '  elif [ ! -f "$1" ]; then return 1',
  '  elif [ -x "$1" ]; then kind=executable',
  '  else kind=file; fi',
  '  case "$system" in Darwin) stamp=$(stat -f "%d:%i:%m:%z" "$1");; *) stamp=$(stat -c "%d:%i:%Y:%s" -- "$1");; esac || return 1',
  '  printf "%s\\0%s\\0%s\\0" "$kind" "$stamp" "$1"',
  '}',
  'system=$(uname -s)',
  'cwd=$1; shift',
  'for path do',
  '  case "$path" in',
  '    /*) ;;',
  '    "~") path=$HOME ;;',
  '    "~/"*) path="$HOME/\${path#??}" ;;',
  '    *) [ -n "$cwd" ] || continue; path="$cwd/$path" ;;',
  '  esac',
  '  if describe "$path"; then exit 0; fi',
  'done',
  // One level only. Do not recursively search a home directory or follow links.
  '[ -n "$cwd" ] && [ "$cwd" != / ] && [ "$cwd" != "$HOME" ] || exit 0',
  'for name do',
  '  case "$name" in ""|.|..|*/*) continue ;; esac',
  '  found=0',
  '  for dir in "$cwd"/*; do',
  '    if [ -d "$dir" ] && [ ! -L "$dir" ] && describe "$dir/$name"; then found=1; fi',
  '  done',
  '  if [ "$found" = 1 ]; then break; fi',
  'done; exit 0',
].join("\n");

export function entries(output) {
  const parts = output.split("\0"), files = [];
  for (let i = 0; i+2 < parts.length; i+=3) {
    const [kind, stamp, path] = parts.slice(i,i+3);
    if (!path.startsWith("/") || /[\x00-\x1f\x7f]/.test(path) || !/^\d+:\d+:\d+:\d+$/.test(stamp))
      throw new Error("Invalid file metadata.");
    files.push({ kind, stamp, path, size: Number(stamp.split(":")[3]) });
  }
  return files;
}

// hc passes arguments directly. Save into a private subdirectory, without overwriting.
export const FETCH = [
  'set -eu',
  'umask 077',
  'hc=$(command -v hc || printf "%s" "$HOME/.local/bin/hc")',
  'mkdir -p "$1"',
  'dir=$(mktemp -d "$1/$2.XXXXXXXX")',
  'dest="$dir/\${3##*/}"',
  'trap \'rm -- "$dir/.part"; rmdir "$dir" 2>/dev/null || true\' EXIT',
  '"$hc" exec --on "$2" -- /bin/cat "$3" > "$dir/.part"',
  '[ "$(wc -c < "$dir/.part")" -eq "$4" ] || exit 1',
  'mv "$dir/.part" "$dest"',
  'trap - EXIT',
  'printf %s "$dest"'
].join("\n");
