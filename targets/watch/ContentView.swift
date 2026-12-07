import SwiftUI

struct ContentView: View {
    @EnvironmentObject var session: PhoneSession

    var body: some View {
        if let w = session.workout {
            WorkoutView(workout: w)
        } else {
            VStack(spacing: 8) {
                Image(systemName: "iphone")
                    .font(.title2)
                Text("Empieza un entreno en el iPhone")
                    .multilineTextAlignment(.center)
                    .font(.footnote)
            }
            .padding()
        }
    }
}

struct WorkoutView: View {
    @EnvironmentObject var session: PhoneSession
    let workout: WWorkout

    var body: some View {
        ScrollView {
            VStack(spacing: 8) {
                if let end = session.restEndsAt {
                    Text("Descanso")
                        .font(.footnote)
                        .foregroundColor(.secondary)
                    Text(end, style: .timer)
                        .font(.system(size: 44, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .foregroundColor(.blue)
                    Button("Saltar") { session.skipRest() }
                } else if let (i, j) = workout.nextPending {
                    let ex = workout.exercises[i]
                    let set = ex.sets[j]
                    Text(ex.name)
                        .font(.headline)
                        .multilineTextAlignment(.center)
                    Text("Serie \(j + 1) de \(ex.sets.count)")
                        .font(.footnote)
                        .foregroundColor(.secondary)
                    Text("\(format(set.weight)) kg × \(set.reps)")
                        .font(.system(size: 26, weight: .bold, design: .rounded))
                    Button(action: { session.completeNextSet() }) {
                        Label("Hecha", systemImage: "checkmark")
                    }
                    .tint(.green)
                    if !session.reachable {
                        Text("iPhone no disponible")
                            .font(.caption2)
                            .foregroundColor(.orange)
                    }
                } else {
                    Image(systemName: "checkmark.seal.fill")
                        .font(.title)
                        .foregroundColor(.green)
                    Text("¡Entreno completo!")
                        .font(.headline)
                    Text("Termínalo en el iPhone")
                        .font(.footnote)
                        .foregroundColor(.secondary)
                }
            }
            .padding(.horizontal, 4)
        }
        .navigationTitle(workout.name)
    }

    private func format(_ w: Double) -> String {
        String(format: "%g", w)
    }
}
