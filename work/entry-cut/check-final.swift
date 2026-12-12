import Foundation
import AVFoundation
import AppKit
let movie = URL(fileURLWithPath:"/Users/prajaktagaikwad/Documents/Codex/2026-12-12/i-need-to-create-a-highly/outputs/09-RewindTrail-cinematic-entry.mp4")
let asset = AVURLAsset(url:movie)
let generator = AVAssetImageGenerator(asset:asset)
generator.appliesPreferredTrackTransform = true
generator.maximumSize=CGSize(width:450,height:300)
generator.requestedTimeToleranceBefore = .zero
generator.requestedTimeToleranceAfter = .zero
for second in [0.1,0.6,1.05,1.35,1.6,2.3,3.1,3.62,4.03,4.3,5.1,6.0] {
    let img = try generator.copyCGImage(at: CMTime(seconds:Double(second),preferredTimescale:600),actualTime:nil)
    let d=NSBitmapImageRep(cgImage:img).representation(using:.jpeg,properties:[.compressionFactor:0.9])!
    try d.write(to: URL(fileURLWithPath:"work/entry-cut/qc-\(second).jpg"))
}
