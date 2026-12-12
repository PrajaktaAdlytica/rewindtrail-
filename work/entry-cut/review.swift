import Foundation
import AVFoundation
import AppKit
let movie = URL(fileURLWithPath:"/Users/prajaktagaikwad/Desktop/Screen Recording 2026-12-12 at 13.05.48.mov")
let asset = AVURLAsset(url:movie)
let generator = AVAssetImageGenerator(asset:asset)
generator.appliesPreferredTrackTransform = true
generator.maximumSize=CGSize(width:450,height:300)
generator.requestedTimeToleranceBefore = .zero
generator.requestedTimeToleranceAfter = .zero
for second in [0,1,2,3,4,5,6,8,10,12,14,16,18,20] {
    let img = try generator.copyCGImage(at: CMTime(seconds:Double(second),preferredTimescale:600),actualTime:nil)
    let d=NSBitmapImageRep(cgImage:img).representation(using:.jpeg,properties:[.compressionFactor:0.9])!
    try d.write(to: URL(fileURLWithPath:"work/entry-cut/ref-\(second).jpg"))
}
