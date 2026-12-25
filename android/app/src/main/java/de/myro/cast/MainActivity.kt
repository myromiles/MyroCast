package de.myro.cast

import android.os.Bundle
import android.view.Menu
import android.view.MenuItem
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.setPadding
import com.google.android.gms.cast.MediaInfo
import com.google.android.gms.cast.MediaMetadata
import com.google.android.gms.cast.framework.CastButtonFactory
import com.google.android.gms.cast.framework.CastContext
import com.google.android.gms.cast.framework.CastSession
import com.google.android.gms.cast.framework.SessionManagerListener
import com.google.android.gms.cast.framework.media.RemoteMediaClient

class MainActivity : AppCompatActivity() {
    private lateinit var castContext: CastContext
    private lateinit var statusText: TextView
    private lateinit var titleText: TextView
    private var pendingUrl: String? = null
    private var pendingTitle: String = "Video"
    private var pendingMime: String = "video/*"

    private val sessionListener = object : SessionManagerListener<CastSession> {
        override fun onSessionStarted(session: CastSession, sessionId: String) {
            statusText.text = "Verbunden mit Google TV. Starte Wiedergabe …"
            loadPendingMedia(session)
        }
        override fun onSessionResumed(session: CastSession, wasSuspended: Boolean) {
            statusText.text = "Mit Google TV verbunden."
            loadPendingMedia(session)
        }
        override fun onSessionEnded(session: CastSession, error: Int) {
            statusText.text = "Nicht verbunden. Tippe oben auf das Cast-Symbol."
        }
        override fun onSessionStarting(session: CastSession) {
            statusText.text = "Verbinde mit Google TV …"
        }
        override fun onSessionResuming(session: CastSession, sessionId: String) {}
        override fun onSessionEnding(session: CastSession) {}
        override fun onSessionStartFailed(session: CastSession, error: Int) {
            statusText.text = "Verbindung fehlgeschlagen (Fehler $error)."
        }
        override fun onSessionResumeFailed(session: CastSession, error: Int) {
            statusText.text = "Wiederverbinden fehlgeschlagen (Fehler $error)."
        }
        override fun onSessionSuspended(session: CastSession, reason: Int) {
            statusText.text = "Verbindung unterbrochen."
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24)
        }
        titleText = TextView(this).apply { textSize = 20f; text = "MYRO CAST" }
        statusText = TextView(this).apply {
            textSize = 16f
            text = "Wähle oben über das Cast-Symbol dein Google TV aus."
            setPadding(0, 24, 0, 24)
        }
        root.addView(titleText)
        root.addView(statusText)
        setContentView(root)

        castContext = CastContext.getSharedInstance(this)
        castContext.sessionManager.addSessionManagerListener(sessionListener, CastSession::class.java)
        handleIncomingIntent()
        updateConnectionStatus()
    }

    override fun onNewIntent(intent: android.content.Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIncomingIntent()
        castContext.sessionManager.currentCastSession?.let { loadPendingMedia(it) }
    }

    private fun handleIncomingIntent() {
        val uri = intent?.data ?: return
        if (uri.scheme != "myrocast" || uri.host != "cast") return
        pendingUrl = uri.getQueryParameter("url")
        pendingTitle = uri.getQueryParameter("title")?.take(200) ?: "Video"
        pendingMime = uri.getQueryParameter("mime")?.take(100) ?: "video/*"
        titleText.text = pendingTitle
        statusText.text = if (castContext.sessionManager.currentCastSession == null) {
            "Video bereit. Tippe oben auf das Cast-Symbol und wähle dein Google TV."
        } else {
            "Verbunden. Starte Wiedergabe …"
        }
    }

    private fun loadPendingMedia(session: CastSession) {
        val url = pendingUrl ?: return
        if (!url.startsWith("https://") && !url.startsWith("http://")) {
            statusText.text = "Diese Video-Adresse wird nicht unterstützt."
            return
        }
        val metadata = MediaMetadata(MediaMetadata.MEDIA_TYPE_MOVIE).apply {
            putString(MediaMetadata.KEY_TITLE, pendingTitle)
        }
        val mediaInfo = MediaInfo.Builder(url)
            .setStreamType(MediaInfo.STREAM_TYPE_BUFFERED)
            .setContentType(pendingMime)
            .setMetadata(metadata)
            .build()
        val client: RemoteMediaClient = session.remoteMediaClient ?: run {
            statusText.text = "Google TV ist verbunden, aber der Media-Player ist nicht bereit."
            return
        }
        client.load(mediaInfo)
        statusText.text = "Sende „$pendingTitle“ an Google TV …"
        pendingUrl = null
    }

    private fun updateConnectionStatus() {
        if (castContext.sessionManager.currentCastSession != null) {
            statusText.text = "Mit Google TV verbunden."
        }
    }

    override fun onCreateOptionsMenu(menu: Menu): Boolean {
        val item = menu.add("Cast")
        item.setShowAsAction(MenuItem.SHOW_AS_ACTION_ALWAYS)
        CastButtonFactory.setUpMediaRouteButton(applicationContext, menu, item.itemId)
        return true
    }

    override fun onDestroy() {
        if (::castContext.isInitialized) {
            castContext.sessionManager.removeSessionManagerListener(sessionListener, CastSession::class.java)
        }
        super.onDestroy()
    }
}
