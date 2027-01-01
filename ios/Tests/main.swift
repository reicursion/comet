// Checks Notes.swift with a folder of sample notes on a Mac: swiftc ios/Comet/Notes.swift ios/Tests/main.swift -o /tmp/notes && /tmp/notes
import Foundation

let disk = FileManager.default, top = disk.temporaryDirectory.appendingPathComponent("My vault \(UUID().uuidString)")
func put(_ path: String, _ text: String) throws {
    let to = top.appendingPathComponent(path)
    try disk.createDirectory(at: to.deletingLastPathComponent(), withIntermediateDirectories: true)
    try Data(text.utf8).write(to: to)
}
func check(_ ok: Bool, _ what: String) { if !ok { print("NOT OK  \(what)"); exit(1) }; print("ok  \(what)") }
func trouble(_ job: () async throws -> Void) async -> String { do { try await job(); return "" } catch { return error.localizedDescription } }

try put(".obsidian/app.json", "{}")
try put(".obsidian/plugins/readme.md", "hidden")
try put("Psych/Memory.md", "# Memory\nCafé")
try put("Psych/Cafe\u{301}.md", "two ways to write é")
try put("Psych/.Far away.md.icloud", "")
try put("Psych/picture.png", "x")
try put("Inbox.md", "")

let store = UserDefaults(suiteName: "comet-test-\(UUID().uuidString)")!, notes = Notes(store: store)
let kept = try await notes.keep(top), id = kept["id"] as! String
check((kept["name"] as! String).hasPrefix("My vault"), "keeps the folder's name")

let list = try await notes.list(id), paths = list.map { $0["p"] as! String }.sorted()
check(paths == [".obsidian", "Inbox.md", "Psych", "Psych/Café.md", "Psych/Far away.md", "Psych/Memory.md"].sorted(), "lists notes and folders, and nothing hidden: \(paths)")
check(list.first { $0["p"] as! String == "Psych" }!["dir"] as? Bool == true, "marks folders")
let now = Date().timeIntervalSince1970 * 1000, at = list.first { $0["p"] as! String == "Inbox.md" }!["t"] as! Double
check(abs(now - at) < 60000, "says when a note changed")
check(JSONSerialization.isValidJSONObject(list), "can be handed to the page")

let memory = try await notes.read(id, "Psych/Memory.md"), cafe = try await notes.read(id, "Psych/Café.md")
check(memory == "# Memory\nCafé" && cafe.hasPrefix("two"), "reads a note")
let seen = try await notes.look(id, "Psych/Memory.md"), folder = try await notes.look(id, "Psych")
check(seen["dir"] as? Bool == false && folder["dir"] as? Bool == true, "looks at one note")
let again = try await Notes(store: store).list(id)
check(again.count == list.count, "remembers the folder after a restart")

let gone = await trouble { _ = try await notes.read(id, "Psych/Gone.md") }, lost = await trouble { _ = try await notes.look(id, "Gone.md") }
check(gone == "Missing" && lost == "Missing", "says when a note is gone")
for path in ["../out.md", "Psych/../../out.md", "/etc/hosts.md", ".obsidian/plugins/readme.md", "Psych//Memory.md", "Psych/picture.png"] {
    let said = await trouble { _ = try await notes.read(id, path) }
    check(said == "Refused", "refuses to read \(path)")
}
for path in ["Psych/Memory.md", "Memory - Summary.md", "Summary/Memory.md", "../Summary/Memory - Summary.md"] {
    let said = await trouble { try await notes.save(id, path, "x") }
    check(said == "Refused", "refuses to save \(path)")
}
try await notes.save(id, "Psych/Summary/Memory - Summary.md", "first")
try await notes.save(id, "Psych/Summary/Memory - Summary.md", "second")
let sum = try await notes.read(id, "Psych/Summary/Memory - Summary.md")
check(sum == "second", "saves a summary, and replaces it")
let stray = await trouble { try await notes.save(id, "Moved/Summary/Memory - Summary.md", "x") }
check(stray == "Missing" && !disk.fileExists(atPath: top.appendingPathComponent("Moved").path), "leaves no stray folder")
let other = await trouble { _ = try await notes.list("someone else") }
check(other == "Folder", "only the folder that was chosen")
try disk.removeItem(at: top)
let removed = await trouble { _ = try await notes.list(id) }
check(!removed.isEmpty, "says when the folder is gone")
