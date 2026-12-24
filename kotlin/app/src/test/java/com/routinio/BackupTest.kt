package com.routinio

import android.content.pm.ApplicationInfo
import org.junit.Assert.assertNotEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment

/** Guards that routines follow the user to a new phone (docs/adr/0020-android-backup-allowed.md). */
@RunWith(RobolectricTestRunner::class)
class BackupTest {
    @Test
    fun `is included in Android backup`() {
        val flags = RuntimeEnvironment.getApplication().applicationInfo.flags
        assertNotEquals(0, flags and ApplicationInfo.FLAG_ALLOW_BACKUP)
    }
}
