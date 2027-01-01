// Reads the words on a screenshot, with where each starts (0 is the top, 100 the bottom), and stops when the sign-in page isn't there.
import AppKit
import Vision

let picture = NSImage(contentsOfFile: CommandLine.arguments[1])!.cgImage(forProposedRect: nil, context: nil, hints: nil)!
let look = VNRecognizeTextRequest()
try VNImageRequestHandler(cgImage: picture).perform([look])
let words = (look.results ?? []).compactMap { x in x.topCandidates(1).first.map { ($0.string, Int((1 - x.boundingBox.maxY) * 100)) } }
words.forEach { print("  \($0.1)%  \($0.0)") }
let all = words.map { $0.0.lowercased() }.joined(separator: " ")
if !all.contains("password") { print("The sign-in page isn't on the screen"); exit(1) }
