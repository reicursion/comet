import Foundation

/// The Obsidian folder you choose once. iOS gives Comet that folder only, and its link is kept on this device.
/// Notes are only read. The one thing that can be saved is "<name> - Summary.md" inside a folder named Summary.
final class Notes {
    struct Trouble: LocalizedError {
        let errorDescription: String?
        static let folder = Trouble(errorDescription: "Folder")   // can't be opened any more
        static let missing = Trouble(errorDescription: "Missing") // the note moved or was deleted
        static let refused = Trouble(errorDescription: "Refused") // not something Comet may open or save
        static let late = Trouble(errorDescription: "Late")       // still on its way from iCloud
    }

    private let store: UserDefaults
    private let patience: TimeInterval
    private let line = DispatchQueue(label: "notes", qos: .userInitiated, attributes: .concurrent)

    init(store: UserDefaults = .standard, patience: TimeInterval = 40) {
        self.store = store
        self.patience = patience
    }

    func keep(_ url: URL) async throws -> [String: Any] {
        try await work {
            let open = url.startAccessingSecurityScopedResource()
            defer { if open { url.stopAccessingSecurityScopedResource() } }
            let id = UUID().uuidString
            self.store.set(["id": id, "link": try url.bookmarkData()], forKey: "folder") // one folder at a time
            return ["id": id, "name": Self.plain(url.lastPathComponent)]
        }
    }

    /// Every note and folder: p its path, t when it last changed, s its size. Nothing is opened, so nothing is downloaded from iCloud.
    func list(_ id: String) async throws -> [[String: Any]] {
        try await work {
            try self.inside(id) { root in
                var out: [[String: Any]] = []
                try self.reading(root) { root in
                    let keys: Set<URLResourceKey> = [.isDirectoryKey, .contentModificationDateKey, .fileSizeKey]
                    _ = try FileManager.default.contentsOfDirectory(atPath: root.path) // says so when the folder is gone
                    guard let all = FileManager.default.enumerator(at: root, includingPropertiesForKeys: Array(keys)) else { throw Trouble.folder }
                    for case let file as URL in all {
                        let about = try? file.resourceValues(forKeys: keys), level = all.level
                        var parts = file.pathComponents.suffix(level).map(Self.plain)
                        guard var name = parts.popLast() else { continue }
                        if about?.isDirectory == true {
                            if name.hasPrefix(".") { all.skipDescendants() }
                            if !name.hasPrefix(".") || (level == 1 && name == ".obsidian") { out.append(["p": (parts + [name]).joined(separator: "/"), "dir": true]) }
                            continue
                        }
                        // A note that is still only in iCloud can be listed as ".Name.md.icloud".
                        if name.hasPrefix("."), name.hasSuffix(".icloud") { name = String(name.dropFirst().dropLast(7)) }
                        guard !name.hasPrefix("."), name.lowercased().hasSuffix(".md") else { continue }
                        out.append(["p": (parts + [name]).joined(separator: "/"), "t": Self.time(about), "s": about?.fileSize ?? 0])
                    }
                }
                return out
            }
        }
    }

    /// Whether it is still there, and when it last changed.
    func look(_ id: String, _ path: String) async throws -> [String: Any] {
        try await work {
            try self.inside(id) { root in
                let file = try Self.place(path, in: root)
                if let about = try? file.resourceValues(forKeys: [.isDirectoryKey, .contentModificationDateKey, .fileSizeKey]) {
                    return ["dir": about.isDirectory == true, "t": Self.time(about), "s": about.fileSize ?? 0]
                }
                let cloud = file.deletingLastPathComponent().appendingPathComponent(".\(file.lastPathComponent).icloud")
                guard let about = try? cloud.resourceValues(forKeys: [.contentModificationDateKey]) else { throw Trouble.missing }
                return ["dir": false, "t": Self.time(about), "s": 0]
            }
        }
    }

    func read(_ id: String, _ path: String) async throws -> String {
        guard path.lowercased().hasSuffix(".md") else { throw Trouble.refused }
        return try await work {
            try self.inside(id) { root in
                var text = ""
                try self.reading(try Self.place(path, in: root)) { file in
                    guard let data = try? Data(contentsOf: file) else { throw Trouble.missing }
                    text = String(decoding: data, as: UTF8.self)
                }
                return text
            }
        }
    }

    func save(_ id: String, _ path: String, _ text: String) async throws {
        let parts = path.components(separatedBy: "/")
        guard parts.count > 1, parts[parts.count - 2] == "Summary", parts[parts.count - 1].hasSuffix(" - Summary.md") else { throw Trouble.refused }
        try await work {
            try self.inside(id) { root in
                let file = try Self.place(path, in: root), folder = file.deletingLastPathComponent()
                // The note's own folder has to be there already, so a moved note can't leave a stray one behind.
                guard FileManager.default.fileExists(atPath: folder.deletingLastPathComponent().path) else { throw Trouble.missing }
                try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
                try self.coordinated { asks, fault, done in
                    asks.coordinate(writingItemAt: file, options: .forReplacing, error: fault) { to in done { try Data(text.utf8).write(to: to, options: .atomic) } }
                }
            }
        }
    }

    // MARK: -

    /// Off the main thread, because iCloud can take its time.
    private func work<T>(_ job: @escaping () throws -> T) async throws -> T {
        try await withCheckedThrowingContinuation { next in line.async { next.resume(with: Result(catching: job)) } }
    }

    private func inside<T>(_ id: String, _ job: (URL) throws -> T) throws -> T {
        guard let kept = store.dictionary(forKey: "folder"), kept["id"] as? String == id, let link = kept["link"] as? Data else { throw Trouble.folder }
        var old = false
        guard let root = try? URL(resolvingBookmarkData: link, bookmarkDataIsStale: &old) else { throw Trouble.folder }
        let open = root.startAccessingSecurityScopedResource()
        defer { if open { root.stopAccessingSecurityScopedResource() } }
        if old, let fresh = try? root.bookmarkData() { store.set(["id": id, "link": fresh], forKey: "folder") }
        return try job(root)
    }

    private func reading(_ url: URL, _ job: @escaping (URL) throws -> Void) throws {
        try coordinated { asks, fault, done in asks.coordinate(readingItemAt: url, options: [], error: fault) { from in done { try job(from) } } }
    }

    /// Takes turns with Obsidian and iCloud, and gives up after a while instead of waiting forever.
    private func coordinated(_ start: (NSFileCoordinator, NSErrorPointer, (() throws -> Void) -> Void) -> Void) throws {
        let asks = NSFileCoordinator(), stop = DispatchWorkItem { asks.cancel() }
        var fault: NSError?, trouble: Error?
        DispatchQueue.global().asyncAfter(deadline: .now() + patience, execute: stop)
        defer { stop.cancel() }
        start(asks, &fault) { job in
            stop.cancel()
            do { try job() } catch { trouble = error }
        }
        if let trouble { throw trouble }
        if let fault { throw fault.code == NSUserCancelledError ? Trouble.late : Trouble.missing }
    }

    /// Only names below the chosen folder, and nothing hidden.
    private static func place(_ path: String, in root: URL) throws -> URL {
        let parts = path.components(separatedBy: "/")
        guard !parts.contains(where: { $0.isEmpty || $0.hasPrefix(".") || $0.contains("\0") }) else { throw Trouble.refused }
        return parts.reduce(root) { $0.appendingPathComponent($1) }
    }

    /// iOS can spell é in two ways. The web has to see the same name on every device.
    private static func plain(_ name: String) -> String { name.precomposedStringWithCanonicalMapping }
    private static func time(_ about: URLResourceValues?) -> Double { ((about?.contentModificationDate?.timeIntervalSince1970 ?? 0) * 1000).rounded() }
}
