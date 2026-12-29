// A fixed source-side program. Arguments are bytes, including spaces and shell punctuation.
// Check worktree markers directly so a lookup never executes project configuration.
export const INSPECT = String.raw`exec /usr/bin/perl -f - "$@" <<'FILE_ACTIONS'
use strict;
use Cwd qw(realpath);
use Time::HiRes qw(lstat time);
use Fcntl ':mode';
sub stop { print "$_[0]\0"; exit 0 }
$SIG{ALRM} = sub { stop("incomplete") };
alarm 3;
my $cwd = shift;
my $home = $ENV{HOME};
sub describe {
    my ($p) = @_;
    my @s = lstat($p);
    unless (@s) { return if $!{ENOENT} || $!{ENOTDIR}; stop("access") }
    my $kind = S_ISLNK($s[2]) ? "link" : S_ISDIR($s[2]) ? "folder" :
               S_ISREG($s[2]) ? (-x $p ? "executable" : "file") : "other";
    stop("access") if $kind eq "other" || ($kind ne "link" && !-r $p);
    my $stamp = sprintf("%s:%s:%.9f:%s:%.9f:%s", @s[0,1,9,7,10,2]);
    return "$kind\0$stamp\0$p\0";
}
for my $name (@ARGV) {
    my $p = $name;
    $p =~ s{^~(?=/|$)}{$home} if $home;
    if ($p !~ m{^/}) {
        stop("unknown") unless $cwd =~ m{^/};
        $p = "$cwd/$p";
    }
    $p =~ s{/+}{/}g;
    $p =~ s{(/\.)+(?=/|$)}{}g;
    $p =~ s{/$}{} unless $p eq "/";
    if ($p =~ m{/\.\.(?:/|$)}) {
        my ($dir,$leaf) = $p =~ m{^(.*)/([^/]*)$};
        my $base = realpath($dir || "/");
        next unless defined $base;
        $p = ($base eq "/" ? "" : $base)."/".$leaf;
        $p = realpath($p) if $leaf eq "..";
    }
    my $hit = describe($p || "/");
    if (defined $hit) { print $hit; stop("end") }
}
my %wanted;
for my $i (0..$#ARGV) {
    $wanted{$ARGV[$i]} = $i if $ARGV[$i] !~ m{/} && $ARGV[$i] !~ /^(?:\.{0,2}|~)$/;
}
stop("end") unless %wanted;
sub line {
    my ($p) = @_;
    return "" if -l $p || !-f $p || -s $p > 4096;
    open my $fh, "<", $p or return "";
    my $s = <$fh> // "";
    chomp $s;
    return $s;
}
sub project {
    my $root = realpath($cwd);
    my $user = realpath($home) // "";
    while ($root && $root ne "/" && $root ne $user) {
        my $git = "$root/.git";
        if (-e $git || -l $git) {
            return if -l $git;
            if (-f $git) {
                my ($to) = line($git) =~ /^gitdir: (.+)$/;
                return unless $to;
                $git = $to =~ m{^/} ? $to : "$root/$to";
            }
            return unless line("$git/HEAD") =~ /^(?:ref: refs\/|[0-9a-f]{40,64}$)/;
            my $common = line("$git/commondir");
            $git = $common =~ m{^/} ? $common : "$git/$common" if length $common;
            return (-d "$git/objects" && -d "$git/refs") ? $root : undef;
        }
        $root =~ s{/[^/]+$}{};
    }
    return;
}
my $root = project() or stop("unknown");
my @dirs = ($root);
my ($best, $count, $bytes, @hits) = (scalar(@ARGV), 0, 0);
my $until = time() + 1.5;
while (@dirs) {
    my $dir = pop @dirs;
    stop("incomplete") if -l $dir || time() > $until;
    opendir my $dh, $dir or stop("incomplete");
    while (defined(my $name = readdir $dh)) {
        next if $name eq "." || $name eq ".." || $name eq ".git";
        stop("incomplete") if ++$count > 30000 || ($count % 128 == 0 && time() > $until);
        my $p = "$dir/$name";
        my @s = lstat($p);
        stop("incomplete") unless @s;
        push @dirs, $p if S_ISDIR($s[2]);
        next unless exists $wanted{$name} && $wanted{$name} <= $best;
        if ($wanted{$name} < $best) { $best = $wanted{$name}; @hits = (); $bytes = 0 }
        my $hit = describe($p) // stop("incomplete");
        stop("incomplete") if @hits >= 64 || ($bytes += length $hit) > 131072;
        push @hits, $hit;
    }
    closedir $dh or stop("incomplete");
}
print @hits;
stop("end");
FILE_ACTIONS`;

export function entries(output) {
  if (output==="unknown\0") throw new Error("No verified project. Select the full path.");
  if (output==="access\0") throw new Error("Cannot read this file. Check access and retry.");
  if (output==="incomplete\0") throw new Error("Search incomplete. Select the full path.");
  const parts=output.split("\0"), files=new Map();
  if (parts.pop()!=="" || parts.pop()!=="end" || parts.length%3 || parts.length>192)
    throw new Error("Incomplete file metadata. Retry.");
  for (let i=0; i<parts.length; i+=3) {
    const [kind,stamp,path]=parts.slice(i,i+3);
    const [, ,mtime,length]=stamp.split(":"), size=Number(length);
    if (!["file","link","folder","executable"].includes(kind) || !path.startsWith("/") ||
        /[\x00-\x1f\x7f\ufffd]/.test(path) || !Number.isSafeInteger(size) ||
        !/^\d+:\d+:-?\d+\.\d+:\d+:-?\d+\.\d+:\d+$/.test(stamp))
      throw new Error("Invalid file metadata. Select the full path.");
    files.set(path,{kind,stamp,path,size,modified:Number(mtime)});
  }
  return [...files.values()].sort((a,b)=>b.modified-a.modified || (a.path<b.path?-1:1));
}

export function modifiedLabel(file) {
  return Number.isFinite(file.modified) ? new Date(file.modified*1000).toISOString().replace("T"," ").replace(/\.\d+Z$/," UTC") : "Unknown time";
}

export function unchanged(file, now) {
  return !!now && file.path===now.path && file.kind===now.kind && file.stamp===now.stamp;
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
