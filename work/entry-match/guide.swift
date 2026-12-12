import AppKit
import ImageIO
let root=URL(fileURLWithPath:FileManager.default.currentDirectoryPath)
let w=1664,h=936
let im=CGImageSourceCreateImageAtIndex(CGImageSourceCreateWithURL(root.appendingPathComponent("outputs/RewindTrail/public/assets/roll.webp") as CFURL,nil)!,0,nil)!
let ctx=CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:0,space:CGColorSpace(name:CGColorSpace.sRGB)!,bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!
ctx.setFillColor(CGColor(gray:0.45,alpha:1));ctx.fill(CGRect(x:0,y:0,width:w,height:h))
ctx.draw(im,in:CGRect(x:430,y:h-240-540,width:960,height:540))
try NSBitmapImageRep(cgImage:ctx.makeImage()!).representation(using:.jpeg,properties:[.compressionFactor:0.96])!.write(to:root.appendingPathComponent("work/entry-match/guide.jpg"))
