// Liest Text samt Position aus einem Bild (Texterkennung von macOS). Aufruf: osascript -l JavaScript ocr-mac.js Bild
// Ausgabe wie ocr.ps1: erste Zeile "Breite Hoehe Drehung", danach je Wort "x y Breite Hoehe Text"
ObjC.import('AppKit'); ObjC.import('Vision');
function run(a) {
  var bild = $.NSBitmapImageRep.imageRepWithData($.NSData.dataWithContentsOfFile(a[0])), W = Number(bild.pixelsWide), H = Number(bild.pixelsHigh);
  if (!(W > 0)) throw new Error('Bild nicht lesbar');
  var q = $.VNRecognizeTextRequest.alloc.init; q.recognitionLevel = 0; q.usesLanguageCorrection = false; q.minimumTextHeight = 0.004;
  $.VNImageRequestHandler.alloc.initWithURLOptions($.NSURL.fileURLWithPath(a[0]), $.NSDictionary.dictionary).performRequestsError($.NSArray.arrayWithObject(q), null);
  var R = q.results, out = [W + ' ' + H + ' 0'];
  for (var i = 0; i < Number(R.count); i++) {
    var t = R.objectAtIndex(i).topCandidates(1).objectAtIndex(0), s = ObjC.unwrap(t.string), re = /\S+/g, m;
    while ((m = re.exec(s))) {
      var b = t.boundingBoxForRangeError($.NSMakeRange(m.index, m[0].length), null).boundingBox;
      out.push([b.origin.x * W, (1 - b.origin.y - b.size.height) * H, b.size.width * W, b.size.height * H].map(Math.round).join(' ') + ' ' + m[0]);
    }
  }
  return out.join('\n');
}
