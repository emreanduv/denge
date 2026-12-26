import Capacitor
import Foundation
import HealthKit
import WebKit

/// Salt okunur sağlık verisi (HealthKit). Yazma izni istenmez, veri cihazdan çıkmaz.
/// Çıktı Android'deki SaglikPlugin.kt ile aynı biçimdedir; hesap www/js/saglik.js'tedir.
@objc(SaglikPlugin)
public class SaglikPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "SaglikPlugin"
    public let jsName = "Saglik"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "durum", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "izinIste", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "oku", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "ayarlariAc", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "geciciSil", returnType: CAPPluginReturnPromise)
    ]

    private let depo = HKHealthStore()
    private let adim = HKQuantityType.quantityType(forIdentifier: .stepCount)!
    private let kat = HKQuantityType.quantityType(forIdentifier: .flightsClimbed)!
    private let egzersiz = HKQuantityType.quantityType(forIdentifier: .appleExerciseTime)!
    private let uyku = HKCategoryType.categoryType(forIdentifier: .sleepAnalysis)!
    private var turler: Set<HKObjectType> { [adim, kat, egzersiz, uyku, HKObjectType.workoutType()] }
    /// Dakikada en az bu kadar adım "tempolu" sayılır.
    private let tempoEsigi = 100.0

    @objc func durum(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else {
            call.resolve(["platform": "ios", "durum": "yok"])
            return
        }
        depo.getRequestStatusForAuthorization(toShare: [], read: turler) { sonuc, _ in
            // iPhone okuma izninin verilip verilmediğini söylemez; yalnız sorulup sorulmadığını bildirir.
            call.resolve(["platform": "ios", "durum": sonuc == .unnecessary ? "soruldu" : "sorulmadi"])
        }
    }

    @objc func izinIste(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else { call.reject("Sağlık verisi yok", "YOK"); return }
        depo.requestAuthorization(toShare: [], read: turler) { tamam, hata in
            if let hata = hata { call.reject(hata.localizedDescription, "IZIN", hata); return }
            call.resolve(["platform": "ios", "durum": tamam ? "soruldu" : "sorulmadi"])
        }
    }

    @objc func ayarlariAc(_ call: CAPPluginCall) {
        // iPhone'da sağlık izinleri Ayarlar › Sağlık › Veri Erişimi altındadır; oraya doğrudan geçiş yoktur.
        call.resolve(["acildi": false])
    }

    /// "Verilerimi sil": kameradan seçilen fotoğrafın geçici dosyaları ve sayfanın ağ önbelleği. Sağlık verisine dokunmaz.
    @objc func geciciSil(_ call: CAPPluginCall) {
        let dosya = FileManager.default
        var kalan = 0
        for f in (try? dosya.contentsOfDirectory(at: dosya.temporaryDirectory, includingPropertiesForKeys: nil)) ?? [] {
            do { try dosya.removeItem(at: f) } catch { kalan += 1 }
        }
        DispatchQueue.main.async {
            WKWebsiteDataStore.default().removeData(ofTypes: [WKWebsiteDataTypeDiskCache, WKWebsiteDataTypeMemoryCache], modifiedSince: .distantPast) {
                if kalan > 0 { call.reject("Silinemeyen geçici dosya: \(kalan)", "GECICI") } else { call.resolve() }
            }
        }
    }

    @objc func oku(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else { call.reject("Sağlık verisi yok", "YOK"); return }
        let n = min(29, max(1, call.getInt("gun") ?? 29)) // bugün dahil
        Task {
            do {
                let takvim = Calendar.current
                let bit = Date()
                let bas = takvim.date(byAdding: .day, value: -(n - 1), to: takvim.startOfDay(for: bit))!
                async let a = gunluk(adim, .count(), bas, bit)
                async let k = gunluk(kat, .count(), bas, bit)
                async let e = gunluk(egzersiz, .minute(), bas, bit)
                async let t = tempo(bas, bit)
                async let u = uykular(takvim.date(byAdding: .day, value: -1, to: bas)!, bit)
                async let w = antrenmanlar(bas, bit)
                let (adimlar, katlar, egzersizler, tempolar, uy, an) = try await (a, k, e, t, u, w)
                var gunler: [[String: Any]] = []
                for i in 0..<n {
                    let g = anahtar(takvim.date(byAdding: .day, value: i, to: bas)!)
                    gunler.append([
                        "gun": g,
                        "adim": adimlar[g].map { $0.rounded() } ?? NSNull(),
                        "kat": katlar[g].map { $0.rounded() } ?? NSNull(),
                        "egzersizDk": egzersizler[g].map { $0.rounded() } ?? NSNull(),
                        "tempoDk": adimlar[g] == nil ? NSNull() : (tempolar[g] ?? 0)
                    ])
                }
                call.resolve(["platform": "ios", "gunler": gunler, "uyku": uy, "antrenman": an])
            } catch {
                let kilitli = (error as? HKError)?.code == .errorDatabaseInaccessible
                call.reject(error.localizedDescription, kilitli ? "KILITLI" : "OKUMA", error)
            }
        }
    }

    // MARK: Sorgular

    private func anahtar(_ d: Date) -> String {
        let c = Calendar.current.dateComponents([.year, .month, .day], from: d)
        return String(format: "%04d-%02d-%02d", c.year!, c.month!, c.day!)
    }

    private func veriYok(_ hata: Error?) -> Bool { (hata as? HKError)?.code == .errorNoData }

    /// Sağlık'ın kendi birleştirmesi: telefon ve saat aynı adımı iki kez saymaz.
    private func dilimler(_ tur: HKQuantityType, _ bas: Date, _ bit: Date, _ aralik: DateComponents) async throws -> HKStatisticsCollection? {
        try await withCheckedThrowingContinuation { devam in
            let s = HKStatisticsCollectionQuery(
                quantityType: tur,
                quantitySamplePredicate: HKQuery.predicateForSamples(withStart: bas, end: bit, options: []),
                options: .cumulativeSum, anchorDate: bas, intervalComponents: aralik)
            s.initialResultsHandler = { _, sonuc, hata in
                if let hata = hata, !self.veriYok(hata) { devam.resume(throwing: hata) } else { devam.resume(returning: sonuc) }
            }
            depo.execute(s)
        }
    }

    private func gunluk(_ tur: HKQuantityType, _ birim: HKUnit, _ bas: Date, _ bit: Date) async throws -> [String: Double] {
        var r: [String: Double] = [:]
        try await dilimler(tur, bas, bit, DateComponents(day: 1))?.enumerateStatistics(from: bas, to: bit) { s, _ in
            if let v = s.sumQuantity()?.doubleValue(for: birim) { r[self.anahtar(s.startDate)] = v }
        }
        return r
    }

    private func tempo(_ bas: Date, _ bit: Date) async throws -> [String: Int] {
        var r: [String: Int] = [:]
        for s in try await dilimler(adim, bas, bit, DateComponents(minute: 1))?.statistics() ?? [] {
            if let v = s.sumQuantity()?.doubleValue(for: .count()), v >= tempoEsigi { r[anahtar(s.startDate), default: 0] += 1 }
        }
        return r
    }

    private func ornekler(_ tur: HKSampleType, _ bas: Date, _ bit: Date) async throws -> [HKSample] {
        try await withCheckedThrowingContinuation { devam in
            let s = HKSampleQuery(
                sampleType: tur,
                predicate: HKQuery.predicateForSamples(withStart: bas, end: bit, options: []),
                limit: HKObjectQueryNoLimit,
                sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: true)]) { _, sonuc, hata in
                if let hata = hata, !self.veriYok(hata) { devam.resume(throwing: hata) } else { devam.resume(returning: sonuc ?? []) }
            }
            depo.execute(s)
        }
    }

    private func ms(_ d: Date) -> Double { (d.timeIntervalSince1970 * 1000).rounded() }

    private func uykular(_ bas: Date, _ bit: Date) async throws -> [[String: Any]] {
        try await ornekler(uyku, bas, bit).compactMap { o in
            guard let k = o as? HKCategorySample else { return nil }
            let tur: String
            switch k.value {
            case HKCategoryValueSleepAnalysis.inBed.rawValue: tur = "yatak"
            case HKCategoryValueSleepAnalysis.awake.rawValue: return nil
            default: tur = "uyku" // uyku ve bütün evreleri
            }
            return ["bas": ms(k.startDate), "bit": ms(k.endDate), "tur": tur]
        }
    }

    private func antrenmanlar(_ bas: Date, _ bit: Date) async throws -> [[String: Any]] {
        let kuvvet: Set<HKWorkoutActivityType> = [.traditionalStrengthTraining, .functionalStrengthTraining, .coreTraining]
        return try await ornekler(HKObjectType.workoutType(), bas, bit).compactMap { o in
            guard let w = o as? HKWorkout else { return nil }
            return ["bas": ms(w.startDate), "bit": ms(w.endDate), "kuvvet": kuvvet.contains(w.workoutActivityType)]
        }
    }
}
