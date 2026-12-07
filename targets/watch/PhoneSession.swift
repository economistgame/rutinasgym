import Foundation
import WatchConnectivity
import WatchKit

struct WSet {
    var reps: Int
    var weight: Double
    var done: Bool
}

struct WExercise {
    var name: String
    var sets: [WSet]
}

struct WWorkout {
    var name: String
    var exercises: [WExercise]

    /// Primera serie sin completar: (ejercicio, serie)
    var nextPending: (Int, Int)? {
        for (i, e) in exercises.enumerated() {
            for (j, s) in e.sets.enumerated() where !s.done {
                return (i, j)
            }
        }
        return nil
    }
}

/// Recibe el estado del entreno desde el iPhone y le envía eventos (serie hecha, saltar descanso).
/// Protocolo documentado en src/watch/appleWatch.ts
final class PhoneSession: NSObject, ObservableObject, WCSessionDelegate {
    static let shared = PhoneSession()

    @Published var workout: WWorkout?
    @Published var restEndsAt: Date?
    @Published var reachable = false

    private var restTimer: Timer?

    override init() {
        super.init()
        guard WCSession.isSupported() else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    // MARK: - Enviar al iPhone

    func completeNextSet() {
        guard var w = workout, let (i, j) = w.nextPending else { return }
        send(["type": "set-done", "exerciseIndex": i, "setIndex": j])
        // Actualización optimista; el iPhone confirmará con el estado real.
        w.exercises[i].sets[j].done = true
        workout = w
        WKInterfaceDevice.current().play(.click)
    }

    func skipRest() {
        send(["type": "skip-rest"])
        setRest(nil)
    }

    private func send(_ payload: [String: Any]) {
        let s = WCSession.default
        guard s.activationState == .activated, s.isReachable else { return }
        s.sendMessage(payload, replyHandler: nil, errorHandler: nil)
    }

    // MARK: - Recibir del iPhone

    private func apply(_ ctx: [String: Any]) {
        guard !ctx.isEmpty else { return }
        workout = Self.parseWorkout(ctx["workout"] as? [String: Any])
        if let ms = (ctx["restEndsAt"] as? NSNumber)?.doubleValue {
            setRest(Date(timeIntervalSince1970: ms / 1000))
        } else {
            setRest(nil)
        }
    }

    private static func parseWorkout(_ d: [String: Any]?) -> WWorkout? {
        guard let d = d, let name = d["name"] as? String else { return nil }
        let exs = (d["exercises"] as? [[String: Any]] ?? []).map { e -> WExercise in
            let sets = (e["sets"] as? [[String: Any]] ?? []).map { s in
                WSet(
                    reps: (s["reps"] as? NSNumber)?.intValue ?? 0,
                    weight: (s["weight"] as? NSNumber)?.doubleValue ?? 0,
                    done: (s["done"] as? NSNumber)?.boolValue ?? false
                )
            }
            return WExercise(name: e["name"] as? String ?? "", sets: sets)
        }
        return WWorkout(name: name, exercises: exs)
    }

    /// Programa el aviso háptico de fin de descanso.
    /// Nota: sin una sesión de entrenamiento (HealthKit) el sistema puede suspender la app con la muñeca bajada.
    private func setRest(_ date: Date?) {
        restTimer?.invalidate()
        restTimer = nil
        guard let date = date, date > Date() else {
            restEndsAt = nil
            return
        }
        restEndsAt = date
        restTimer = Timer.scheduledTimer(withTimeInterval: date.timeIntervalSinceNow, repeats: false) { [weak self] _ in
            WKInterfaceDevice.current().play(.notification)
            self?.restEndsAt = nil
        }
    }

    // MARK: - WCSessionDelegate

    func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
        DispatchQueue.main.async {
            self.reachable = session.isReachable
            self.apply(session.receivedApplicationContext)
        }
    }

    func sessionReachabilityDidChange(_ session: WCSession) {
        DispatchQueue.main.async { self.reachable = session.isReachable }
    }

    func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) {
        DispatchQueue.main.async { self.apply(applicationContext) }
    }
}
