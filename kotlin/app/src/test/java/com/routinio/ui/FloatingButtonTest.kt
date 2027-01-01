package com.routinio.ui

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createComposeRule
import com.routinio.data.Routine
import com.routinio.data.newTask
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** That the floating button looks and sits the same on every screen that has one, and says what it does. */
@RunWith(RobolectricTestRunner::class)
class FloatingButtonTest {
    @get:Rule
    val composeRule = createComposeRule()

    private val morning =
        Routine(id = "1", name = "Morning", tasks = listOf(newTask(id = "a", name = "Shower")))

    private enum class Place(val label: String) {
        HOME("New routine"),
        ROUTINE("Start"),
        ROUTINE_WITHOUT_TASKS("Start"),
        EDITING("Add task"),
    }

    private fun boundsInEachPlace(): Map<Place, Rect> {
        var place by mutableStateOf(Place.HOME)
        composeRule.setContent {
            RoutinioTheme {
                when (place) {
                    Place.HOME -> HomeScreen(listOf(morning), onOpenRoutine = {}, onAddRoutine = {})
                    else -> RoutineScreen(
                        routine = if (place == Place.ROUTINE_WITHOUT_TASKS) morning.copy(tasks = emptyList()) else morning,
                        draft = if (place == Place.EDITING) morning else null,
                        isNew = false,
                        onEdit = {},
                        onRename = {},
                        onSave = {},
                        onSaveAndLeave = {},
                        onAddTask = {},
                        onStart = {},
                        onBack = {},
                    )
                }
            }
        }
        return Place.entries.associateWith {
            place = it
            composeRule.waitForIdle()
            composeRule.onNode(hasClickAction() and hasText(it.label)).fetchSemanticsNode().boundsInRoot
        }
    }

    @Test
    fun `is labelled, and has the same height and corner on every screen`() {
        val bounds = boundsInEachPlace()

        val home = bounds.getValue(Place.HOME)
        bounds.forEach { (place, button) ->
            assertEquals("$place height", home.height, button.height, 0.5f)
            assertEquals("$place right edge", home.right, button.right, 0.5f)
            assertEquals("$place bottom edge", home.bottom, button.bottom, 0.5f)
        }
    }
}
