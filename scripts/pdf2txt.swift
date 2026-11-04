import PDFKit
for p in CommandLine.arguments.dropFirst() {
  print("=================== \((p as NSString).lastPathComponent)")
  if let d = PDFDocument(url: URL(fileURLWithPath: p)) { print(d.string ?? "<kein Text>") } else { print("<nicht lesbar>") }
}
