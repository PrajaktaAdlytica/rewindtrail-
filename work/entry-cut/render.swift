import Foundation
import AVFoundation
import CoreGraphics
import ImageIO
import CoreVideo

let dir=URL(fileURLWithPath:FileManager.default.currentDirectoryPath)
func file(_ s:String)->URL { dir.appendingPathComponent(s) }
let base=CGImageSourceCreateImageAtIndex(CGImageSourceCreateWithURL(URL(fileURLWithPath:CommandLine.arguments[1]) as CFURL,nil)!,0,nil)!
let movie=AVURLAsset(url:file("outputs/RewindTrail/public/assets/rewind.mp4"))
let hero=AVAssetImageGenerator(asset:movie)
hero.appliesPreferredTrackTransform=true
hero.requestedTimeToleranceBefore = .zero
hero.requestedTimeToleranceAfter = CMTime(value:1,timescale:60)
let W=1600,H=900,fps=30,frames=183
let wide=CGFloat(W),high=CGFloat(H)
let dest=file("outputs/09-RewindTrail-cinematic-entry.mp4")
let writer=try AVAssetWriter(outputURL:dest,fileType:.mp4)
let settings:[String:Any]=[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:W,AVVideoHeightKey:H,AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:6500000,AVVideoMaxKeyFrameIntervalKey:30, AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel]]
let input=AVAssetWriterInput(mediaType:.video,outputSettings:settings)
let attrs:[String:Any]=[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:W,kCVPixelBufferHeightKey as String:H,kCVPixelBufferCGImageCompatibilityKey as String:true,kCVPixelBufferCGBitmapContextCompatibilityKey as String:true]
let adaptor=AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:input,sourcePixelBufferAttributes:attrs)
writer.add(input);writer.shouldOptimizeForNetworkUse=true
guard writer.startWriting() else {fatalError(writer.error!.localizedDescription)}
writer.startSession(atSourceTime:.zero)
let space=CGColorSpace(name:CGColorSpace.sRGB)!
func color(_ r:CGFloat,_ g:CGFloat,_ b:CGFloat,_ a:CGFloat=1)->CGColor {CGColor(srgbRed:r,green:g,blue:b,alpha:a)}
func progress(_ t:CGFloat,_ a:CGFloat,_ b:CGFloat)->CGFloat {min(1,max(0,(t-a)/(b-a)))}
func smooth(_ t:CGFloat,_ a:CGFloat,_ b:CGFloat)->CGFloat {let u=progress(t,a,b);return u*u*(3-2*u)}
func smoother(_ t:CGFloat,_ a:CGFloat,_ b:CGFloat)->CGFloat {let u=progress(t,a,b);return u*u*u*(u*(u*6-15)+10)}
func paint(_ c:CGContext,_ image:CGImage,_ r:CGRect){
 c.saveGState();c.translateBy(x:r.minX,y:r.maxY);c.scaleBy(x:1,y:-1);c.draw(image,in:CGRect(origin:.zero,size:r.size));c.restoreGState()
}
func path(_ c:CGContext,_ points:[CGPoint]){c.beginPath();c.addLines(between:points);c.closePath()}
func pt(_ x:CGFloat,_ y:CGFloat)->CGPoint { CGPoint(x:x,y:y) }
func slit(_ c:CGContext,_ t:CGFloat){
 let extent=0.018+0.48*smoother(t,0,0.85)+0.075*smooth(t,0.76,1.72)
 let hh=1.4+8*smooth(t,0.29,0.84)+high*0.55*smoother(t,0.72,1.93)
 let mid=high*(0.52-0.02*smooth(t,0.8,1.78)), x=wide*(0.5-extent), y=mid-hh
 let right=wide-x, tip=min(max(2,hh*0.77),26)*(1-smooth(t,1.43,1.92))
 path(c,[pt(x,mid),pt(x+tip,y),pt(right-tip,y),pt(right,mid),pt(right-tip,mid+hh),pt(x+tip,mid+hh)]);c.clip()
}
let bw=CGFloat(base.width),bh=CGFloat(base.height)
// Resample a narrow neighbouring area to carry the taped joint along the film.
let patch=base.cropping(to:CGRect(x:870,y:505,width:22,height:109))!
func material(_ c:CGContext,_ t:CGFloat){
 let v=smooth(t,0.62,4.64)
 let scale=max(wide/bw,high/bh)*(1.026+0.087*v)
 c.saveGState();c.translateBy(x:(wide-bw*scale)*(0.41+0.35*v),y:(high-bh*scale)*0.55);c.scaleBy(x:scale,y:scale)
 paint(c,base,CGRect(x:0,y:0,width:bw,height:bh))
 // Source image coordinates are in the same space as the photographic plate.
 c.saveGState()
 path(c,[pt(860,510),pt(870,509),pt(854,610),pt(844,609)]);c.clip()
 paint(c,patch,CGRect(x:843,y:505,width:28,height:109));c.restoreGState()
 let drift=92*(0.18*t/4.5 + 0.82*smooth(t,1.14,4.55))
 let tx=865-drift,ty=510+drift*0.050,bx=849-drift,by=608-drift*0.068
 path(c,[pt(tx-1.25,ty),pt(tx+1.3,ty),pt(bx+1.85,by),pt(bx-1.4,by)])
 c.setFillColor(color(0.49,0.105,0.056,0.90));c.fillPath()
 c.restoreGState()
}
func post(_ c:CGContext,_ x:CGFloat,_ width:CGFloat){
 let stops:[CGColor]=[color(0.07,0.047,0.030,0),color(0.08,0.06,0.047,0.93),color(0.082,0.064,0.052,1),color(0.041,0.04,0.040,1),color(0.043,0.043,0.043,1),color(0.13,0.105,0.079,0.96),color(0.08,0.07,0.057,0)]
 let g=CGGradient(colorsSpace:space,colors:stops as CFArray,locations:[0,0.065,0.095,0.24,0.85,0.94,1])!
 c.drawLinearGradient(g,start:pt(x,0),end:pt(x+width,0),options:[])
}
for n in 0..<frames {
 autoreleasepool {
  while !input.isReadyForMoreMediaData {Thread.sleep(forTimeInterval:0.003)}
  var pixel:CVPixelBuffer?
  guard CVPixelBufferPoolCreatePixelBuffer(nil,adaptor.pixelBufferPool!,&pixel)==kCVReturnSuccess,let p=pixel else{fatalError("Pixel buffer allocation")}
  CVPixelBufferLockBaseAddress(p,[])
  let flags=CGImageAlphaInfo.noneSkipFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue
  let c=CGContext(data:CVPixelBufferGetBaseAddress(p),width:W,height:H,bitsPerComponent:8,bytesPerRow:CVPixelBufferGetBytesPerRow(p),space:space,bitmapInfo:flags)!
  c.translateBy(x:0,y:high);c.scaleBy(x:1,y:-1);c.interpolationQuality = .high
  let t=CGFloat(n)/CGFloat(fps)
  c.setFillColor(color(0.932,0.93,0.911));c.fill(CGRect(x:0,y:0,width:W,height:H))
  c.saveGState()
  if t<1.94 {slit(c,t)}
  let start:CGFloat=3.36,end:CGFloat=3.88,postWidth=wide*0.21
  // Pass one near upright from right to left. The cut travels wholly inside its opaque interior.
  let x=wide+postWidth*0.12-(wide+postWidth*1.27)*progress(t,start,end)
  if t<end { material(c,t) }
  if t>=start {
   let frame=try! hero.copyCGImage(at:CMTime(seconds:Double(t-start),preferredTimescale:600),actualTime:nil)
   c.saveGState()
   if t<end{c.clip(to:CGRect(x:x+postWidth*0.50,y:0,width:wide*1.5,height:high))}
   paint(c,frame,CGRect(x:0,y:0,width:wide,height:high));c.restoreGState()
   if t<end {post(c,x,postWidth)}
  }
  c.restoreGState()
  CVPixelBufferUnlockBaseAddress(p,[])
  guard adaptor.append(p,withPresentationTime:CMTime(value:Int64(n),timescale:Int32(fps))) else{fatalError(writer.error?.localizedDescription ?? "Append frame")}
 }
}
input.markAsFinished()
let done=DispatchSemaphore(value:0)
writer.finishWriting{done.signal()};done.wait()
guard writer.status == .completed else{fatalError(writer.error?.localizedDescription ?? "Render failed")}
print("Rendered \(frames) frames at \(fps) fps")
