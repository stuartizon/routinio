package com.routinio.ui

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isHeading
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.text.TextLayoutResult
import com.routinio.data.Routine
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.GraphicsMode

/** The big heading at the top of a screen. */
@RunWith(RobolectricTestRunner::class)
class ScreenHeadingTest {
    @get:Rule
    val composeRule = createComposeRule()

    private fun showRoutine(name: String) = composeRule.setContent {
        RoutinioTheme {
            RoutineScreen(
                routine = Routine(id = "1", name = name),
                draft = null,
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

    @Test
    fun `the home screen has one, even without routines`() {
        composeRule.setContent { HomeScreen(emptyList(), onOpenRoutine = {}, onAddRoutine = {}) }

        composeRule.onNode(isHeading() and hasText("My Routines")).assertIsDisplayed()
    }

    @Test
    fun `a new task has one`() {
        composeRule.setContent { NewTaskScreen(onSave = {}, onBack = {}) }

        composeRule.onNode(isHeading() and hasText("New task")).assertIsDisplayed()
    }

    @Test
    // Otherwise every letter is one pixel wide, and nothing wraps.
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun `a long routine name is shown in full`() {
        val name = "Saturday morning before the whole family wakes up"
        showRoutine(name)

        val layouts = mutableListOf<TextLayoutResult>()
        composeRule.onNode(isHeading() and hasText(name))
            .performSemanticsAction(SemanticsActions.GetTextLayoutResult) { assertTrue(it(layouts)) }
        assertFalse(layouts.single().hasVisualOverflow)
    }
}
