package com.enyakinoed.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        createNotificationChannels();
    }

    /**
     * Bildirim kanalları (sunucu api/_lib.ts CHANNEL ile aynı kimlikler). Kullanıcı her birini
     * telefon ayarlarından ayrı yönetebilir. Kanal ayarları ilk oluşturmadan sonra değişmez.
     */
    private void createNotificationChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm == null) return;

        NotificationChannel acil = new NotificationChannel("acil_cagri", "Acil çağrılar", NotificationManager.IMPORTANCE_HIGH);
        acil.setDescription("Yakınında biri kalp masajı veya OED yardımı istediğinde");
        Uri ses = Uri.parse("android.resource://" + getPackageName() + "/" + R.raw.acil_cagri);
        acil.setSound(ses, new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build());
        acil.enableVibration(true);
        acil.setVibrationPattern(new long[]{0, 600, 250, 600, 250, 600, 250, 900});
        acil.enableLights(true);
        acil.setLightColor(Color.RED);
        acil.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(acil);

        NotificationChannel duyuru = new NotificationChannel("duyurular", "Duyurular", NotificationManager.IMPORTANCE_DEFAULT);
        duyuru.setDescription("Yenilikler, hatırlatmalar ve ilk yardım bilgileri");
        nm.createNotificationChannel(duyuru);

        NotificationChannel bilgi = new NotificationChannel("bilgilendirme", "Hesap bildirimleri", NotificationManager.IMPORTANCE_DEFAULT);
        bilgi.setDescription("Gönüllü kaydı ve sertifika onayı gibi bildirimler");
        nm.createNotificationChannel(bilgi);
    }
}
