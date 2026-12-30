// Keep the Core's binary payload out of the mod's text-only process result.
export const CHUNK=4*1024*1024;
export const LARGE=2*CHUNK;
const failure="Download incomplete. Check the connection and retry.";
const digestProgram=String.raw`use Digest::SHA;
die if -l $ARGV[0] || !-f $ARGV[0];
open my $in,"<:raw",$ARGV[0] or die;
print Digest::SHA->new(256)->addfile($in)->hexdigest;`;

// Runs on the display Mac only. Each child can stage one verified chunk.
// Only the still-live controller calls publish after rechecking the source.
const helper=String.raw`use strict;
use Digest::SHA 'sha256_hex';
use File::Temp 'tempdir';
use File::Path 'make_path';
use Fcntl ':flock';
use JSON::PP 'decode_json';
use MIME::Base64 'decode_base64';
umask 077;
my ($op,$root,$permanent,$origin,$src,$size,$digest,$dir,$n,$want,$route)=@ARGV;
my ($leaf)=$src =~ m{/([^/]+)$};
die unless $root =~ m{^/} && !-l $root;
sub hashfile {
    my ($path)=@_;
    return "" unless -f $path && !-l $path;
    open my $in,"<:raw",$path or return "";
    return Digest::SHA->new(256)->addfile($in)->hexdigest;
}
sub names {
    my ($base)=@_;
    return () if -l $base || !-d $base;
    opendir my $dh,$base or return ();
    return grep { $_ ne "." && $_ ne ".." } readdir $dh;
}
sub receipt {
    my ($d)=@_;
    return if -l $d || -l "$d/.ready" || !-f "$d/.ready";
    open my $fh,"<","$d/.ready" or return;
    my $s=<$fh> // "";
    return $s =~ /^([0-9a-f]{64}) (none|unknown|[0-9]+)$/;
}
sub mark {
    my ($d,$sha,$lease)=@_;
    die if -l $d || -l "$d/.ready";
    open my $fh,">","$d/.ready" or die;
    print $fh "$sha $lease" or die;
    close $fh or die;
}
sub staged {
    my ($d)=@_;
    return if -l $d || !-o $d || -l "$d/.stage" || !-f "$d/.stage";
    open my $fh,"<","$d/.stage" or return;
    return (<$fh> // "") eq "herdr-file-actions-v2";
}
sub abort_stage {
    my ($d)=@_;
    return if !staged($d) || -e "$d/.ready";
    unlink "$d/.part" if -f "$d/.part" && !-l "$d/.part";
    unlink "$d/.stage";
    rmdir "$d/data";
    rmdir $d;
}
if ($op eq "sweep") {
    my $budget=128;
    for my $key (names($root)) {
        next unless $key =~ /^[0-9a-f]{64}$/ && !-l "$root/$key";
        for my $sub (names("$root/$key")) {
            next unless $sub =~ /^\.fa-[A-Za-z0-9_]{8}$/;
            exit unless $budget--;
            my $d="$root/$key/$sub";
            next if -l $d || -l "$d/data";
            my ($sha,$lease)=receipt($d);
            if (!$sha) {
                abort_stage($d) if -f "$d/.part" && -M "$d/.part" > 1;
                next;
            }
            next if $lease eq "unknown" || $lease eq $n;
            if ($lease ne "none") { mark($d,$sha,"none"); next }
            next if -M "$d/.ready" < 7;
            my @files=names("$d/data");
            next unless @files==1;
            my $p="$d/data/$files[0]";
            next unless hashfile($p) eq $sha;
            unlink $p or next;
            unlink "$d/.ready";
            rmdir "$d/data"; rmdir $d;
        }
        rmdir "$root/$key";
    }
    exit;
}
if ($op eq "check") {
    die unless $dir =~ m{^\Q$root\E/[a-f0-9]{64}/\.fa-[a-zA-Z0-9_]{8}$} && !-l "$dir/data";
    my ($sha)=receipt($dir);
    die unless $sha && $src eq "$dir/data/$leaf" && !-x $src && hashfile($src) eq $sha;
    exit;
}
if ($op eq "lease") {
    die unless $dir =~ m{^\Q$root\E/[a-f0-9]{64}/\.fa-[a-zA-Z0-9_]{8}$} && $n =~ /^(?:unknown|[0-9]+)$/;
    my ($sha,$existing)=receipt($dir);
    die unless $sha;
    mark($dir,$sha,$n) unless $existing eq "unknown";
    exit;
}
die unless defined $leaf && $leaf ne "." && $leaf ne ".." && $digest =~ /^[0-9a-f]{64}$/;
my $base=$permanent ? $root : "$root/".sha256_hex($origin,"\0",$src,"\0",$digest);
die if -l $base;
if ($op eq "start") {
    make_path($base,{mode=>0700});
    die unless -d $base && -o $base && !-l $base;
    open my $guard,"<",$base or die;
    flock($guard,LOCK_EX) or die;
    if ($permanent) {
        for my $sub (names($base)) {
            next unless $sub =~ /^\.fa-[A-Za-z0-9_]{8}$/;
            my $d="$base/$sub";
            abort_stage($d) if staged($d) && -M "$d/.stage" > 1 && (!-f "$d/.part" || -M "$d/.part" > 1);
        }
    } else {
        for my $sub (names($base)) {
            next unless $sub =~ /^\.fa-[A-Za-z0-9_]{8}$/;
            my $d="$base/$sub";
            next if -l $d || -l "$d/data";
            my ($sha)=receipt($d);
            my $p="$d/data/$leaf";
            if ($sha && $sha eq $digest && hashfile($p) eq $digest) {
                utime undef,undef,"$d/.ready";
                print "ready\0$p"; exit;
            }
            if (!$sha && -f "$d/.part" && time()-(stat "$d/.part")[9] < 120) {
                print "wait"; exit;
            }
        }
    }
    open my $df,"-|","/bin/df","-Pk",$base or die;
    my @df=<$df>;
    close $df or die;
    my @fields=split ' ',$df[-1];
    die if @fields<4 || $fields[3]*1024 < $size;
    $dir=tempdir(".fa-XXXXXXXX",DIR=>$base,CLEANUP=>0);
    open my $marker,">","$dir/.stage" or die;
    print $marker "herdr-file-actions-v2" or die;
    close $marker or die;
    open my $file,">:raw","$dir/.part" or die;
    close $file or die;
    print "new\0$dir"; exit;
}
die unless $dir =~ m{^\Q$base\E/\.fa-[a-zA-Z0-9_]{8}$} && !-l $dir && -o $dir;
my $part="$dir/.part";
if ($op eq "abort") { abort_stage($dir); exit }
die unless staged($dir) && -f $part && !-l $part && !-e "$dir/.ready";
if ($op eq "chunk") {
    die unless -s $part == $n && $n % 1048576 == 0 && $want>0 && $want<=4194304;
    my $hc=(grep { m{^/} && -x "$_/hc" } split /:/,$ENV{PATH})[0] // "$ENV{HOME}/.local/bin";
    open my $pipe,"-|","$hc/hc","exec","--json","--on",$route,"--timeout","75","--",
        "/bin/dd","if=$src","bs=1048576","skip=".int($n/1048576),"count=".int(($want+1048575)/1048576) or die;
    local $/;
    my $raw=<$pipe>;
    close $pipe or die;
    my $r=decode_json($raw);
    die unless defined $r->{code} && $r->{code}==0 && !$r->{truncated} && !$r->{timed_out};
    my $chunk=decode_base64($r->{stdout});
    die unless length($chunk)==$want;
    die unless staged($dir) && -f $part && !-l $part;
    open my $out,">>:raw",$part or die;
    print $out $chunk or die;
    close $out or die;
    die unless -s $part == $n+$want;
    print $n+$want; exit;
}
die unless $op eq "publish" && -s $part == $size && hashfile($part) eq $digest;
if ($permanent) {
    my ($stem,$ext)=($leaf,"");
    if ($leaf =~ /^(.+)(\.[^.]+)$/) { ($stem,$ext)=($1,$2) }
    for my $i (0..9999) {
        my $p=$i ? "$root/$stem ($i)$ext" : "$root/$leaf";
        if (link $part,$p) { unlink $part; unlink "$dir/.stage"; rmdir $dir; print $p; exit }
        die unless $!{EEXIST};
    }
    die;
}
mkdir "$dir/data",0700 or die;
my $p="$dir/data/$leaf";
rename $part,$p or die;
mark($dir,$digest,"none");
unlink "$dir/.stage";
print $p;
`;

function local(ops,...args) {
  return ops.exec("/usr/bin/perl",["-f","-e",helper,"--",...args.map(String)],failure,{timeout:100000});
}

export function checkCopy(ops,path) {
  const dir=path.split("/").slice(0,-2).join("/");
  return ops.exec("/usr/bin/perl",["-f","-e",helper,"--","check",ops.cache,"0","",path,"","",dir],
    "The local copy changed or is unavailable. Retry.",{timeout:100000});
}

export function copyLease(ops,path,count) {
  const dir=path.split("/").slice(0,-2).join("/");
  return local(ops,"lease",ops.cache,0,"","","","",dir,Number.isSafeInteger(count)?count:"unknown");
}

export function sweep(ops,count) {
  if (Number.isSafeInteger(count)) return local(ops,"sweep",ops.cache,0,"","","","","",count);
}

export async function fetchFile(file,source,permanent,ops) {
  if (!source.machine || !source.origin || !["file","executable"].includes(file.kind) ||
      !Number.isSafeInteger(file.size) || file.size<0 || !file.path.startsWith("/")) throw new Error(failure);
  const {size,path}=file, root=permanent?ops.downloads:ops.cache;
  if (size>=LARGE && !await ops.confirm({size,path,machine:source.machine,destination:root+"/"+path.split("/").pop(),permanent})) return null;
  const active=()=>{ if (!ops.active()) throw new Error("Transfer cancelled."); };
  const digest=async ()=>{
    const hash=await ops.exec("/usr/bin/perl",["-f","-e",digestProgram,"--",path],failure,{on:source.machine,timeout:120000});
    if (!/^[\da-f]{64}$/.test(hash)) throw new Error(failure);
    return hash;
  };
  active();
  await ops.verify();
  const expected=await digest();
  const invoke=(mode,...args)=>local(ops,mode,root,Number(permanent),source.origin,path,size,expected,...args);
  let dir;
  try {
    for (let i=0;!dir;i++) {
      active();
      const [state,value]=(await invoke("start")).split("\0");
      if (state==="wait" && i<600) { await ops.sleep(250); continue; }
      if (!value?.startsWith(root+"/")) throw new Error(failure);
      if (state==="ready" && !permanent) {
        await ops.verify();
        active();
        return value;
      }
      if (state!=="new") throw new Error(failure);
      dir=value;
    }
    // Closing a GPUI view cancels its pending promises, including finally.
    // Register a separate close callback before any child receives bytes.
    const owned=dir;
    ops.stage?.(()=>invoke("abort",owned).catch(()=>{}));
    ops.progress(0);
    for (let offset=0;offset<size;offset+=CHUNK) {
      active();
      await ops.verify();
      active();
      const n=Math.min(size-offset,CHUNK);
      const received=await invoke("chunk",dir,offset,n,source.machine);
      if (Number(received)!==offset+n) throw new Error(failure);
      ops.progress(offset+n);
    }
    active();
    await ops.verify();
    if (await digest()!==expected) throw new Error(failure);
    await ops.verify();
    active();
    const result=await invoke("publish",dir);
    if (!result.startsWith(root+"/")) throw new Error(failure);
    dir=null;
    return result;
  } finally {
    ops.stage?.(null);
    if (dir) await invoke("abort",dir).catch(()=>{});
  }
}
