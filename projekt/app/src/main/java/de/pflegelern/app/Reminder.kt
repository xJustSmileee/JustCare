package de.pflegelern.app

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import java.util.Calendar

object Reminder {
    const val ACTION = "de.pflegelern.app.ERINNERN"
    private const val FLAGS = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE

    private fun prefs(c: Context) = c.getSharedPreferences("erinnerung", Context.MODE_PRIVATE)

    fun store(c: Context, on: Boolean, hour: Int, minute: Int) {
        prefs(c).edit()
            .putBoolean("on", on)
            .putInt("h", hour.coerceIn(0, 23))
            .putInt("m", minute.coerceIn(0, 59))
            .commit()
    }

    private val TEXTE = mapOf(
        "de" to arrayOf("Lernerinnerung", "Zeit für deine Karteikarten", "Ein paar Minuten reichen für heute."),
        "en" to arrayOf("Study reminder", "Time for your flashcards", "A few minutes are enough for today."),
        "it" to arrayOf("Promemoria di studio", "È ora delle tue schede di studio", "Per oggi bastano pochi minuti."),
        "fr" to arrayOf("Rappel de révision", "C’est l’heure de tes cartes", "Quelques minutes suffisent pour aujourd’hui."),
        "lt" to arrayOf("Mokymosi priminimas", "Metas tavo kortelėms", "Šiandien užteks kelių minučių.")
    )

    fun language(c: Context, code: String) {
        if (code in TEXTE) prefs(c).edit().putString("lang", code).apply()
    }

    fun schedule(c: Context) {
        val am = c.getSystemService(AlarmManager::class.java)
        val pi = PendingIntent.getBroadcast(c, 1, Intent(c, ReminderReceiver::class.java).setAction(ACTION), FLAGS)
        am.cancel(pi)
        val p = prefs(c)
        if (!p.getBoolean("on", false)) return
        val t = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, p.getInt("h", 18))
            set(Calendar.MINUTE, p.getInt("m", 0))
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (timeInMillis <= System.currentTimeMillis()) add(Calendar.DAY_OF_YEAR, 1)
        }
        if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.timeInMillis, pi)
        } else {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.timeInMillis, pi)
        }
    }

    fun show(c: Context) {
        if (!prefs(c).getBoolean("on", false)) return
        val t = TEXTE[prefs(c).getString("lang", "de")] ?: TEXTE.getValue("de")
        val nm = c.getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(
            NotificationChannel("lernen", t[0], NotificationManager.IMPORTANCE_DEFAULT)
        )
        val open = PendingIntent.getActivity(c, 2, Intent(c, MainActivity::class.java), FLAGS)
        nm.notify(
            1, Notification.Builder(c, "lernen")
                .setSmallIcon(R.drawable.ic_note)
                .setColor(0xFF2B4ACB.toInt())
                .setContentTitle(t[1])
                .setContentText(t[2])
                .setContentIntent(open)
                .setAutoCancel(true)
                .build()
        )
    }
}

class ReminderReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        if (i.action == Reminder.ACTION) Reminder.show(c)
        Reminder.schedule(c)
    }
}
