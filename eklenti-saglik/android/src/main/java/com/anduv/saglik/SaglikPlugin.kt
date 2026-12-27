package com.anduv.saglik

import android.content.Intent
import android.net.Uri
import android.os.Environment
import androidx.activity.result.ActivityResult
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.aggregate.AggregateMetric
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.FloorsClimbedRecord
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.AggregateGroupByDurationRequest
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.Period
import java.time.ZoneId
import kotlin.math.roundToLong
import kotlin.reflect.KClass
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import org.json.JSONObject

/**
 * Salt okunur sağlık verisi (Health Connect). Yazma izni istenmez, veri cihazdan çıkmaz.
 * Çıktı iOS'taki SaglikPlugin.swift ile aynı biçimdedir; hesap www/js/saglik.js'tedir.
 */
@CapacitorPlugin(name = "Saglik")
class SaglikPlugin : Plugin() {
    private val kapsam = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private val sozlesme = PermissionController.createRequestPermissionResultContract()
    private val adimIzni = HealthPermission.getReadPermission(StepsRecord::class)
    private val katIzni = HealthPermission.getReadPermission(FloorsClimbedRecord::class)
    private val uykuIzni = HealthPermission.getReadPermission(SleepSessionRecord::class)
    private val egzersizIzni = HealthPermission.getReadPermission(ExerciseSessionRecord::class)
    private val izinler = setOf(adimIzni, katIzni, uykuIzni, egzersizIzni)

    override fun handleOnDestroy() {
        kapsam.cancel()
        super.handleOnDestroy()
    }

    private fun baslat(call: PluginCall, is_: suspend () -> Unit) {
        kapsam.launch {
            try {
                is_()
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                call.reject(e.message ?: "Health Connect okunamadı", "OKUMA", e)
            }
        }
    }

    private fun hazir() = HealthConnectClient.getSdkStatus(context) == HealthConnectClient.SDK_AVAILABLE

    private suspend fun durumNesnesi(): JSObject {
        val r = JSObject().put("platform", "android")
        when (HealthConnectClient.getSdkStatus(context)) {
            HealthConnectClient.SDK_AVAILABLE -> {
                val v = HealthConnectClient.getOrCreate(context).permissionController.getGrantedPermissions()
                r.put("durum", if (v.none { it in izinler }) "sorulmadi" else "soruldu")
                r.put("izinler", JSObject()
                    .put("adim", adimIzni in v).put("kat", katIzni in v)
                    .put("uyku", uykuIzni in v).put("egzersiz", egzersizIzni in v))
            }
            HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> r.put("durum", "kur")
            else -> r.put("durum", "yok")
        }
        return r
    }

    @PluginMethod
    fun durum(call: PluginCall) = baslat(call) { call.resolve(durumNesnesi()) }

    @PluginMethod
    fun izinIste(call: PluginCall) = baslat(call) {
        if (!hazir()) {
            call.resolve(durumNesnesi())
        } else {
            startActivityForResult(call, sozlesme.createIntent(context, izinler), "izinSonucu")
        }
    }

    @ActivityCallback
    private fun izinSonucu(call: PluginCall?, @Suppress("UNUSED_PARAMETER") sonuc: ActivityResult) {
        if (call != null) baslat(call) { call.resolve(durumNesnesi()) }
    }

    /** Health Connect kuruluysa ayarlarını, değilse Play sayfasını açar. */
    @PluginMethod
    fun ayarlariAc(call: PluginCall) = baslat(call) {
        val niyet = if (hazir()) Intent(HealthConnectClient.ACTION_HEALTH_CONNECT_SETTINGS)
        else Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.apps.healthdata"))
        activity.startActivity(niyet)
        call.resolve(JSObject().put("acildi", true))
    }

    /**
     * "Verilerimi sil": Capacitor, kamerayla çekilen öğün fotoğrafının tam boyunu uygulamanın Pictures klasöründe bırakır
     * (BridgeWebChromeClient.createImageFile). Onlar ve sayfanın ağ önbelleği silinir; Health Connect'e ve galeriye dokunulmaz.
     */
    @PluginMethod
    fun geciciSil(call: PluginCall) = baslat(call) {
        val dosyalar = context.getExternalFilesDir(Environment.DIRECTORY_PICTURES)?.listFiles().orEmpty()
        val kalan = dosyalar.count { !it.deleteRecursively() }
        bridge.webView.clearCache(true)
        if (kalan > 0) call.reject("Silinemeyen fotoğraf dosyası: $kalan", "GECICI") else call.resolve()
    }

    @PluginMethod
    fun oku(call: PluginCall) = baslat(call) {
        if (!hazir()) {
            call.reject("Health Connect hazır değil", "YOK")
            return@baslat
        }
        val n = (call.getInt("gun") ?: 29).coerceIn(1, 29) // bugün dahil; izinden önce en çok 30 gün okunur
        val c = HealthConnectClient.getOrCreate(context)
        val v = c.permissionController.getGrantedPermissions()
        val bolge = ZoneId.systemDefault()
        val simdi = Instant.now()
        val ilk = LocalDate.now(bolge).minusDays(n - 1L)

        val adim = if (adimIzni in v) gunluk(c, StepsRecord.COUNT_TOTAL, ilk) { it.toDouble() } else emptyMap()
        val kat = if (katIzni in v) gunluk(c, FloorsClimbedRecord.FLOORS_CLIMBED_TOTAL, ilk) { it } else emptyMap()
        val egzersiz = if (egzersizIzni in v)
            gunluk(c, ExerciseSessionRecord.EXERCISE_DURATION_TOTAL, ilk) { it.seconds / 60.0 } else emptyMap()

        val gunler = JSArray()
        for (i in 0 until n) {
            val g = ilk.plusDays(i.toLong())
            gunler.put(JSObject()
                .put("gun", g.toString())
                .put("adim", sayi(adim[g]))
                .put("kat", sayi(kat[g]))
                .put("egzersizDk", sayi(egzersiz[g]))
                .put("tempoDk", if (adim[g] == null) JSONObject.NULL else tempo(c, g, bolge, simdi)))
        }

        val uyku = JSArray()
        if (uykuIzni in v) {
            for (s in hepsi(c, SleepSessionRecord::class, ilk.minusDays(1).atStartOfDay(bolge).toInstant(), simdi)) {
                val evre = s.stages.filter { it.stage in UYKU_EVRELERI }
                if (s.stages.isEmpty()) uyku.put(aralik(s.startTime, s.endTime).put("tur", "uyku"))
                else evre.forEach { uyku.put(aralik(it.startTime, it.endTime).put("tur", "uyku")) }
            }
        }
        val antrenman = JSArray()
        if (egzersizIzni in v) {
            for (e in hepsi(c, ExerciseSessionRecord::class, ilk.atStartOfDay(bolge).toInstant(), simdi)) {
                antrenman.put(aralik(e.startTime, e.endTime).put("kuvvet", e.exerciseType in KUVVET))
            }
        }
        call.resolve(JSObject().put("platform", "android").put("gunler", gunler).put("uyku", uyku).put("antrenman", antrenman))
    }

    private fun sayi(d: Double?): Any = d?.roundToLong() ?: JSONObject.NULL

    private fun aralik(a: Instant, b: Instant) = JSObject().put("bas", a.toEpochMilli()).put("bit", b.toEpochMilli())

    /** Health Connect'in kendi birleştirmesi: iki kaynak aynı adımı iki kez saymaz. */
    private suspend fun <T : Any> gunluk(
        c: HealthConnectClient, olcu: AggregateMetric<T>, ilk: LocalDate, cevir: (T) -> Double
    ): Map<LocalDate, Double> =
        c.aggregateGroupByPeriod(AggregateGroupByPeriodRequest(
            metrics = setOf(olcu),
            timeRangeFilter = TimeRangeFilter.between(ilk.atStartOfDay(), LocalDateTime.now()),
            timeRangeSlicer = Period.ofDays(1)
        )).mapNotNull { d -> d.result[olcu]?.let { d.startTime.toLocalDate() to cevir(it) } }.toMap()

    /** Dakikada en az 100 adım atılan dakikaların sayısı. */
    private suspend fun tempo(c: HealthConnectClient, g: LocalDate, bolge: ZoneId, simdi: Instant): Int {
        val bas = g.atStartOfDay(bolge).toInstant()
        val bit = minOf(g.plusDays(1).atStartOfDay(bolge).toInstant(), simdi)
        if (!bas.isBefore(bit)) return 0
        return c.aggregateGroupByDuration(AggregateGroupByDurationRequest(
            metrics = setOf(StepsRecord.COUNT_TOTAL),
            timeRangeFilter = TimeRangeFilter.between(bas, bit),
            timeRangeSlicer = Duration.ofMinutes(1)
        )).count { (it.result[StepsRecord.COUNT_TOTAL] ?: 0L) >= TEMPO_ESIGI }
    }

    private suspend fun <T : Record> hepsi(c: HealthConnectClient, tur: KClass<T>, bas: Instant, bit: Instant): List<T> {
        val r = mutableListOf<T>()
        var sayfa: String? = null
        do {
            val y = c.readRecords(ReadRecordsRequest(tur, TimeRangeFilter.between(bas, bit), pageToken = sayfa))
            r += y.records
            sayfa = y.pageToken
        } while (!sayfa.isNullOrEmpty())
        return r
    }

    private companion object {
        const val TEMPO_ESIGI = 100L
        val UYKU_EVRELERI = setOf(
            SleepSessionRecord.STAGE_TYPE_SLEEPING, SleepSessionRecord.STAGE_TYPE_LIGHT,
            SleepSessionRecord.STAGE_TYPE_DEEP, SleepSessionRecord.STAGE_TYPE_REM)
        val KUVVET = setOf(
            ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING, ExerciseSessionRecord.EXERCISE_TYPE_WEIGHTLIFTING,
            ExerciseSessionRecord.EXERCISE_TYPE_CALISTHENICS)
    }
}
