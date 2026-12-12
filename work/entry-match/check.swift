import AppKit
import AVFoundation
let root=URL(fileURLWithPath:FileManager.default.currentDirectoryPath)
let asset=AVURLAsset(url:root.appendingPathComponent("outputs/RewindTrail/public/assets/rewind.mp4"))
let g=AVAssetImageGenerator(asset:asset)
g.maximumSize=CGSize(width:600,height:400)
try NSBitmapImageRep(cgImage:g.copyCGImage(at:.zero,actualTime:nil)).representation(using:.jpeg,properties:[.compressionFactor:0.92])!.write(to:root.appendingPathComponent("work/entry-match/zero.jpg"))
