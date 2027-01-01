package com.routinio.data

import org.junit.Assert.assertEquals
import org.junit.Test

class NewTaskTest {
    @Test
    fun `a new task has a star icon and lasts a minute`() {
        assertEquals(
            Task(id = "a", name = "Shower", icon = "star", durationSeconds = 60),
            newTask(id = "a", name = "Shower"),
        )
    }

    @Test
    fun `a new task can be given another icon`() {
        assertEquals("shower", newTask(id = "a", name = "Shower", icon = "shower").icon)
    }

    @Test
    fun `a new task can be given another duration`() {
        assertEquals(90, newTask(id = "a", name = "Shower", durationSeconds = 90).durationSeconds)
    }
}
