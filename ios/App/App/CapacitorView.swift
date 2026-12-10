import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        KidsBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// The game's screen. Small children swipe everywhere, and a swipe that starts at the
/// bottom edge of the iPad opens the Dock / the app switcher (or a swipe from the top opens
/// Notification Center), which throws them out of the game. Asking iPadOS to "defer" those
/// edge gestures means the first swipe only shows a small tab and does nothing; a grown-up
/// who really wants to leave just swipes a second time. (Capacitor itself decides about the home indicator line;
/// the SwiftUI side in App.swift asks for it to be hidden.)
class KidsBridgeViewController: CAPBridgeViewController {
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        setNeedsUpdateOfScreenEdgesDeferringSystemGestures()
    }
}
