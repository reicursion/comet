import SwiftUI

@main
struct CometApp: App {
    var body: some Scene {
        WindowGroup { Home() }
    }
}

struct Home: View {
    @ObservedObject private var page = CometPage.shared

    var body: some View {
        ZStack {
            Color(uiColor: .systemBackground)
            PageView()
            if let trouble = page.trouble {
                VStack(spacing: 16) {
                    Text("Can't reach Comet").font(.headline)
                    Text(trouble).font(.footnote).foregroundColor(.secondary).multilineTextAlignment(.center)
                    Button("Try again") { page.open() }.buttonStyle(.borderedProminent)
                }
                .padding(32)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background(Color(uiColor: .systemBackground))
            }
        }
        .ignoresSafeArea()
        .onOpenURL { page.follow($0) }
    }
}

struct PageView: UIViewRepresentable {
    func makeUIView(context: Context) -> UIView { CometPage.shared.web }
    func updateUIView(_ view: UIView, context: Context) {}
}
