import { previewType } from "./paths.js";
import { previewPage } from "./viewer-model.js";

export const pageProgram=String.raw`use strict;
use Encode qw(decode FB_CROAK);
my ($file,$from,$n)=@ARGV;
die if -l $file || !-f $file;
open my $f,"<:raw",$file or die;
seek($f,$from,0) or die;
my $read=read $f,my $bytes,$n+3;
die if !defined $read || $read<$n;
my $i=0;
$i++ while $from && $i<3 && substr($bytes,$i,1) =~ /[\x80-\xbf]/;
$n++ while $n<$read && substr($bytes,$n,1) =~ /[\x80-\xbf]/;
my $page=substr($bytes,$i,$n-$i);
my $copy=$page;
decode("UTF-8",$copy,FB_CROAK);
die if $page =~ /\x00/;
print $page;`;

export function textBody(value) {
  if (typeof value!=="string" || /[\0\x01-\x08\x0e-\x1a]/.test(value))
    throw new Error("Preview unavailable. Check the file type or use Open.");
  return value;
}

export async function readPreview(file,index,ops) {
  const type=previewType(file.path);
  if (!type || !["file","executable"].includes(file.kind)) throw new Error("Preview unavailable.");
  const page=previewPage(file.size,index);
  if (type==="image") return {type,asset:await ops.image(file)};
  const raw=page.count===1 ? await ops.read(file.path) :
    await ops.exec("/usr/bin/perl",["-f","-e",pageProgram,"--",file.path,String(page.offset),String(page.length)],
      "Cannot read this page. Retry or use Open.",{on:ops.machine});
  const body=textBody(raw);
  // Disable automatic external image requests. Raw HTML is disabled on the view.
  return {type,body:type==="markdown"?body.replace(/!\[/g,"\\!["):body,page};
}
