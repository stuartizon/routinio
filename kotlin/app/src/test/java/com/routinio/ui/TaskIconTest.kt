package com.routinio.ui

import com.routinio.R
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class TaskIconTest {
    @Test
    fun `finds the picture for a saved icon`() {
        assertEquals(R.drawable.task_icon_star, taskIcon("star"))
    }

    @Test
    fun `an icon this version doesn't have is left out`() {
        assertNull(taskIcon("not-an-icon"))
    }
}
