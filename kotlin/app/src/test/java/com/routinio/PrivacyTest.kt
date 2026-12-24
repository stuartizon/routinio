package com.routinio

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import org.junit.Assert.assertFalse
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment

/** Guards the promise that the app itself never sends user data anywhere (docs/adr/0001-on-device-only-storage.md). */
@RunWith(RobolectricTestRunner::class)
class PrivacyTest {
    private val context: Context = RuntimeEnvironment.getApplication()

    @Test
    fun `does not request internet access`() {
        val info = context.packageManager.getPackageInfo(context.packageName, PackageManager.GET_PERMISSIONS)
        assertFalse(info.requestedPermissions.orEmpty().contains(Manifest.permission.INTERNET))
    }
}
