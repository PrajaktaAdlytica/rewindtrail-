import Foundation
import AVFoundation
import AppKit
let movie = URL(fileURLWithPath:"/Users/prajaktagaikwad/Desktop/Screen Recording 2026-12-12 at 13.05.48.mov")
let asset = AVURLAsset(url:movie)
let generator = AVAssetImageGenerator(asset:asset)
generator.appliesPreferredTrackTransform = true
generator.maximumSize=CGSize(width:1200,height:800)
for second in [6,19,40,50,60,70,80,90,110] {
    let img = try generator.copyCGImage(at: CMTime(seconds:Double(second),preferredTimescale:600),actualTime:nil)
    let d=NSBitmapImageRep(cgImage:img).representation(using:.jpeg,properties:[.compressionFactor:0.9])!
    try d.write(to: URL(fileURLWithPath:"work/terminal-\(second).jpg"))
}
