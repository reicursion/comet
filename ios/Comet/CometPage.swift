import AVFoundation
import UIKit
import UniformTypeIdentifiers
import WebKit

/// Shows the live Comet, so web updates arrive here without installing the app again.
/// bridge.js runs inside the page before Comet does, and talks to this class.
@MainActor
final class CometPage: NSObject, ObservableObject {
    static let shared = CometPage()

    @Published var trouble: String?
    let web: WKWebView
    private let host: String
    private let notes = Notes()
    private var saved: [ObjectIdentifier: URL] = [:]
    private var picking: CheckedContinuation<URL?, Never>?

    private override init() {
        host = Bundle.main.object(forInfoDictionaryKey: "CometHost") as? String ?? ""
        let setup = WKWebViewConfiguration()
        // Together with WKAppBoundDomains in Info.plist, this lets the page keep itself for offline use.
        setup.limitsNavigationsToAppBoundDomains = true
        setup.allowsInlineMediaPlayback = true
        web = WKWebView(frame: .zero, configuration: setup)
        super.init()

        let scripts = web.configuration.userContentController
        if let file = Bundle.main.url(forResource: "bridge", withExtension: "js"), let bridge = try? String(contentsOf: file, encoding: .utf8) {
            scripts.addUserScript(WKUserScript(source: bridge, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        scripts.addScriptMessageHandler(self, contentWorld: .page, name: "comet")

        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = .systemBackground
        web.scrollView.backgroundColor = .systemBackground
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.allowsBackForwardNavigationGestures = true
        web.allowsLinkPreview = false
        if #available(iOS 16.4, *) { web.isInspectable = true }
        open()
    }

    func open(_ place: String = "") {
        trouble = nil
        guard let url = URL(string: "https://\(host)/\(place)") else { trouble = "The address in the app isn't right."; return }
        web.load(URLRequest(url: url))
    }

    /// hello-comet://m/<module> opens a module and hello-comet://go/<module> starts a round, like the same links on the web.
    func follow(_ url: URL) {
        let id = url.lastPathComponent
        guard let kind = url.host, ["m", "go"].contains(kind), id.range(of: "^[A-Za-z0-9_-]{1,80}$", options: .regularExpression) != nil else { return }
        if web.isLoading || web.url?.host != host { open("#\(kind)/\(id)") } else { web.evaluateJavaScript("location.hash = '#\(kind)/\(id)'; 0", completionHandler: nil) }
    }

    private func answer(_ body: [String: Any]) async throws -> Any? {
        let id = body["id"] as? String ?? "", path = body["path"] as? String ?? ""
        switch body["do"] as? String {
        case "pick":
            guard let url = await pickFolder() else { return nil }
            return try await notes.keep(url)
        case "list": return try await notes.list(id)
        case "look": return try await notes.look(id, path)
        case "read": return try await notes.read(id, path)
        case "save":
            try await notes.save(id, path, body["text"] as? String ?? "")
            return true
        case "print":
            printPage()
            return true
        case "awake":
            stayAwake(body["on"] as? Bool ?? false)
            return true
        case "theme":
            let theme = body["theme"] as? String
            web.window?.overrideUserInterfaceStyle = theme == "dark" ? .dark : theme == "light" ? .light : .unspecified
            return true
        default: return nil
        }
    }

    private var top: UIViewController? {
        var top = web.window?.rootViewController
        while let next = top?.presentedViewController { top = next }
        return top
    }

    private func pickFolder() async -> URL? {
        picked(nil)
        guard let top else { return nil }
        return await withCheckedContinuation { next in
            picking = next
            let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.folder])
            picker.delegate = self
            top.present(picker, animated: true)
        }
    }

    private func picked(_ url: URL?) {
        picking?.resume(returning: url)
        picking = nil
    }

    /// For Listen: the screen stays on, and the voice is heard with the phone on silent.
    private func stayAwake(_ on: Bool) {
        guard UIApplication.shared.isIdleTimerDisabled != on else { return }
        UIApplication.shared.isIdleTimerDisabled = on
        let sound = AVAudioSession.sharedInstance()
        if on {
            try? sound.setCategory(.playback, mode: .spokenAudio, options: .duckOthers)
            try? sound.setActive(true)
        } else {
            try? sound.setActive(false, options: .notifyOthersOnDeactivation) // music comes back to its own volume
            try? sound.setCategory(.ambient)
        }
    }

    /// The page's own print() does nothing inside an app.
    private func printPage() {
        let job = UIPrintInteractionController.shared, info = UIPrintInfo(dictionary: nil)
        info.jobName = web.title ?? "Comet"
        info.outputType = .general
        job.printInfo = info
        job.printFormatter = web.viewPrintFormatter()
        if UIDevice.current.userInterfaceIdiom == .pad {
            job.present(from: CGRect(x: web.bounds.midX, y: web.bounds.midY, width: 1, height: 1), in: web, animated: true, completionHandler: nil)
        } else {
            job.present(animated: true, completionHandler: nil)
        }
    }

    private func share(_ file: URL) {
        let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = web
        sheet.popoverPresentationController?.sourceRect = CGRect(x: web.bounds.midX, y: web.bounds.midY, width: 1, height: 1)
        top?.present(sheet, animated: true)
    }
}

extension CometPage: UIDocumentPickerDelegate {
    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) { picked(urls.first) }
    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) { picked(nil) }
}

extension CometPage: WKScriptMessageHandlerWithReply {
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) async -> (Any?, String?) {
        guard message.frameInfo.isMainFrame, message.frameInfo.securityOrigin.host == host, let body = message.body as? [String: Any] else { return (nil, "Not allowed") }
        do { return (try await answer(body), nil) } catch { return (nil, error.localizedDescription) }
    }
}

extension CometPage: WKNavigationDelegate, WKUIDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        if action.shouldPerformDownload { return .download }
        if let frame = action.targetFrame, !frame.isMainFrame { return .allow }
        guard let url = action.request.url else { return .cancel }
        if action.targetFrame != nil, url.host == host || url.scheme == "about" { return .allow }
        // Obsidian, Orbit and everything else opens in its own app or in Safari.
        if ["https", "http", "mailto", "obsidian"].contains(url.scheme ?? "") { _ = await UIApplication.shared.open(url) }
        return .cancel
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { trouble = nil }

    // A page that closes or reloads can't say that it stopped listening.
    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) { stayAwake(false) }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        let code = (error as NSError).code
        if code != NSURLErrorCancelled && code != 102 { trouble = error.localizedDescription }
    }

    // iOS can close the page to save memory. It comes back where it was, such as in a practice test.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { if webView.url == nil { open() } else { webView.reload() } }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
}

extension CometPage: WKDownloadDelegate {
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String) async -> URL? {
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let file = folder.appendingPathComponent(suggestedFilename)
        saved[ObjectIdentifier(download)] = file
        return file
    }

    func downloadDidFinish(_ download: WKDownload) {
        if let file = saved.removeValue(forKey: ObjectIdentifier(download)) { share(file) }
    }
}
