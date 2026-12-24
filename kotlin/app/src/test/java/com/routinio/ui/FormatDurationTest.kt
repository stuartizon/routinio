package com.routinio.ui

import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment

@RunWith(RobolectricTestRunner::class)
class FormatDurationTest {
    private fun format(seconds: Int) = RuntimeEnvironment.getApplication().resources.formatDuration(seconds)

    @Test
    fun `shows only the parts that aren't zero`() {
        assertEquals("30 sec", format(30))
        assertEquals("5 min", format(300))
        assertEquals("1 min 30 sec", format(90))
        assertEquals("1 hr 30 min", format(5400))
        assertEquals("9 hr 59 min 55 sec", format(35995))
    }

    @Test
    fun `shows zero as seconds`() {
        assertEquals("0 sec", format(0))
    }
}
