package com.routinio.ui

import com.routinio.R
import com.routinio.data.newTask
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class TaskIconTest {
    private fun search(query: String) = searchTaskIcons(query).map { it.name }

    @Test
    fun `finds the picture for a saved icon`() {
        assertEquals(R.drawable.task_icon_star, taskIcon("star")?.picture)
        assertEquals(R.drawable.task_icon_alarm_clock, taskIcon("alarm-clock")?.picture)
    }

    @Test
    fun `an icon this version doesn't have is left out`() {
        assertNull(taskIcon("not-an-icon"))
    }

    @Test
    fun `the icon of a new task is one of the choices`() {
        assertNotNull(taskIcon(newTask(id = "a", name = "").icon))
    }

    @Test
    fun `no two icons share a name, label or picture`() {
        assertEquals(taskIcons, taskIcons.distinctBy { it.name })
        assertEquals(taskIcons, taskIcons.distinctBy { it.label })
        assertEquals(taskIcons, taskIcons.distinctBy { it.picture })
    }

    @Test
    fun `every category has icons`() {
        assertEquals(IconCategory.entries.toSet(), taskIcons.map { it.category }.toSet())
    }

    @Test
    fun `a blank search finds every icon`() {
        assertEquals(taskIcons, searchTaskIcons(""))
        assertEquals(taskIcons, searchTaskIcons("  "))
    }

    @Test
    fun `search matches part of a label, in capitals or not`() {
        assertTrue("toothbrush" in search("BRUSH"))
    }

    @Test
    fun `search matches keywords`() {
        assertTrue("toothbrush" in search("teeth"))
    }

    @Test
    fun `search matches categories`() {
        val hygiene = taskIcons.filter { it.category == IconCategory.HYGIENE }.map { it.name }

        assertTrue(search("hygiene").containsAll(hygiene))
    }

    @Test
    fun `search needs every word to match, in any order`() {
        assertEquals(listOf("light-bulb"), search("bulb light"))
        assertEquals(listOf("light-bulb"), search(" light  bulb "))
    }

    @Test
    fun `a search can find nothing`() {
        assertEquals(emptyList<String>(), search("xyzzy"))
    }
}
