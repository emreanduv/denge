package com.anduv.saglik

import android.graphics.Color
import android.os.Bundle
import android.widget.ScrollView
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

/** Health Connect'in istediği açıklama ekranı: hangi veri, neden, nereye gider. */
class IzinGerekcesiActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val tr = resources.configuration.locales[0].language == "tr"
        val yazi = TextView(this).apply {
            textSize = 17f
            setLineSpacing(0f, 1.25f)
            setTextColor(Color.parseColor("#173b40"))
            text = if (tr) TR else EN
        }
        val kok = ScrollView(this).apply {
            setBackgroundColor(Color.parseColor("#fbf7ef"))
            addView(yazi)
        }
        val b = (20 * resources.displayMetrics.density).toInt()
        ViewCompat.setOnApplyWindowInsetsListener(kok) { v, i ->
            val s = i.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(s.left + b, s.top + b, s.right + b, s.bottom + b)
            i
        }
        setContentView(kok)
    }

    private companion object {
        const val TR = "Sağlık verin neden okunuyor?\n\n" +
            "Denge; adım, çıkılan kat, uyku ve egzersiz kayıtlarını yalnızca sana göstermek için okur.\n\n" +
            "Hiçbir kaydını değiştirmez ya da silmez. Verin bu telefonda kalır; bir sunucuya gönderilmez, reklam için kullanılmaz.\n\n" +
            "İzni istediğin zaman Health Connect ayarlarından kapatabilirsin.\n\n" +
            "Denge tıbbi bir cihaz değildir."
        const val EN = "Why is your health data read?\n\n" +
            "Denge reads steps, floors climbed, sleep and exercise records only to show them to you.\n\n" +
            "It never changes or deletes a record. Your data stays on this phone; it is not sent to a server or used for advertising.\n\n" +
            "You can turn access off at any time in Health Connect settings.\n\n" +
            "Denge is not a medical device."
    }
}
