import AVFoundation
import Foundation

let base=URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let asset=AVURLAsset(url:base.appendingPathComponent("outputs/09-RewindTrail-cinematic-entry.mp4"))
let track=asset.tracks(withMediaType:.video).first!
for (name,width,height,bitrate) in [("entry-wide",1280,720,2100000),("entry-small",768,432,860000)]{
 let destination=base.appendingPathComponent("outputs/RewindTrail/public/assets/"+name+".mp4")
 let reader=try AVAssetReader(asset:asset)
 reader.timeRange=CMTimeRange(start:.zero,duration:CMTime(value:129,timescale:30))
 let output=AVAssetReaderTrackOutput(track:track,outputSettings:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA])
 output.alwaysCopiesSampleData=false;reader.add(output)
 let writer=try AVAssetWriter(outputURL:destination,fileType:.mp4)
 let settings:[String:Any]=[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:width,AVVideoHeightKey:height,AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:bitrate,AVVideoMaxKeyFrameIntervalKey:30]]
 let input=AVAssetWriterInput(mediaType:.video,outputSettings:settings)
 writer.add(input);writer.shouldOptimizeForNetworkUse=true
 guard reader.startReading(),writer.startWriting() else{fatalError("Encoder unavailable")}
 writer.startSession(atSourceTime:.zero)
 while let sample=output.copyNextSampleBuffer(){
  while !input.isReadyForMoreMediaData{Thread.sleep(forTimeInterval:0.002)}
  guard input.append(sample) else{fatalError(writer.error!.localizedDescription)}
 }
 guard reader.status == .completed else{fatalError("Incomplete input")}
 input.markAsFinished();let done=DispatchSemaphore(value:0);writer.finishWriting{done.signal()};done.wait()
 guard writer.status == .completed else{fatalError(writer.error!.localizedDescription)}
 print(name)
}
