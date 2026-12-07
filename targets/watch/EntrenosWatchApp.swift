import SwiftUI

@main
struct EntrenosWatchApp: App {
    @StateObject private var session = PhoneSession.shared

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(session)
        }
    }
}
