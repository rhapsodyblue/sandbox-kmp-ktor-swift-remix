// Renders an SVG into a square PNG with AppKit (NSImage reads SVG), so no image tool is needed on
// the host. Usage: xcrun swift scripts/render-icon.swift INPUT.svg OUTPUT.png SIZE [opaque]
// `opaque` leaves out the alpha channel (the App Store refuses app icons with one).
import AppKit

let arguments = CommandLine.arguments
guard (4...5).contains(arguments.count), let size = Int(arguments[3]), size > 0 else {
    FileHandle.standardError.write(Data("usage: render-icon.swift INPUT.svg OUTPUT.png SIZE [opaque]\n".utf8))
    exit(2)
}
guard let image = NSImage(contentsOf: URL(fileURLWithPath: arguments[1])) else {
    FileHandle.standardError.write(Data("cannot read \(arguments[1])\n".utf8))
    exit(1)
}
let opaque = arguments.count == 5 && arguments[4] == "opaque"
guard
    let bitmap = NSBitmapImageRep(
        bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size, bitsPerSample: 8, samplesPerPixel: opaque ? 3 : 4,
        hasAlpha: !opaque, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)
else { exit(1) }
bitmap.size = NSSize(width: size, height: size)
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)
NSGraphicsContext.current?.imageInterpolation = .high
image.draw(in: NSRect(x: 0, y: 0, width: size, height: size))
NSGraphicsContext.restoreGraphicsState()
guard let png = bitmap.representation(using: .png, properties: [:]) else { exit(1) }
try png.write(to: URL(fileURLWithPath: arguments[2]))
