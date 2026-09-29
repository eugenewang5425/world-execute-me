// NVENC is selected explicitly for the current NVIDIA workstation; other
// machines may still choose libx264. Never silently substitute an encoder.
export function videoCodec(name){
 if(name==='h264_nvenc')return ['-c:v',name,'-preset','p6','-tune','hq','-rc','vbr','-cq','18','-b:v','0','-pix_fmt','yuv420p'];
 if(name==='libx264')return ['-c:v',name,'-crf','18','-preset','medium','-pix_fmt','yuv420p'];
 throw Error(`Unsupported video encoder: ${name}`);
}
