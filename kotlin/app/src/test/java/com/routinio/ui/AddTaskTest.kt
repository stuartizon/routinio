package com.routinio.ui

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertIsNotFocused
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeDown
import com.routinio.MainActivity
import com.routinio.data.Routine
import com.routinio.data.newTask
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** Adding a task to a routine in edit mode, using the real activity and storage. */
@RunWith(RobolectricTestRunner::class)
class AddTaskTest {
    @get:Rule
    val composeRule = createAndroidComposeRule<MainActivity>()

    private val shower = newTask(id = "a", name = "Shower")

    /** Opens a new task for the open routine, which has to be in edit mode for that. */
    private fun openNewTask() {
        composeRule.startEditing()
        composeRule.onNodeWithContentDescription("Add task").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("New task"))
    }

    private fun saveTask() {
        composeRule.onNodeWithContentDescription("Save task").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("Edit routine"))
        composeRule.waitForIdle()
    }

    private fun saveRoutine() {
        composeRule.onNodeWithContentDescription("Save routine").performClick()
        composeRule.waitUntilExactlyOneExists(hasEditButton)
    }

    private fun openDurationPicker() {
        composeRule.onNodeWithContentDescription("Duration").performClick()
        composeRule.waitUntilExactlyOneExists(hasContentDescription("Minutes", substring = true))
    }

    private fun minutesWheel() = composeRule.onNodeWithContentDescription("Minutes", substring = true)

    @Test
    fun `an empty routine explains how to add a task`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))

        composeRule.onNodeWithText("Edit this routine to add tasks.").assertIsDisplayed()
        composeRule.onNodeWithContentDescription("Add task").assertDoesNotExist()

        composeRule.startEditing()

        composeRule.onNodeWithText("Tap the + button to add your first task.").assertIsDisplayed()
    }

    @Test
    fun `the name field is ready to type in`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))
        openNewTask()

        composeRule.onNodeWithText("Name").assertIsFocused()
    }

    @Test
    fun `a saved task appears at the end of the routine`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning", tasks = listOf(shower)))
        openNewTask()
        composeRule.onNodeWithText("Name").performTextInput("Eat breakfast")
        saveTask()
        saveRoutine()

        composeRule.waitUntilExactlyOneExists(hasText("2 tasks · 2 min"))
        val first = composeRule.onNodeWithText("Shower").getBoundsInRoot()
        val second = composeRule.onNodeWithText("Eat breakfast").getBoundsInRoot()
        assertTrue(first.bottom <= second.top)
    }

    @Test
    fun `a new task is dropped if the routine isn't saved`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning", tasks = listOf(shower)))
        openNewTask()
        composeRule.onNodeWithText("Name").performTextInput("Eat breakfast")
        saveTask()
        composeRule.onNodeWithText("Eat breakfast").assertIsDisplayed()

        composeRule.onNodeWithContentDescription("Back").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("My Routines"))
        composeRule.onNodeWithText("Morning").performClick()

        // The home card shows the same summary, so wait for the routine screen itself.
        composeRule.waitUntilExactlyOneExists(hasEditButton)
        composeRule.waitForIdle()
        composeRule.onNodeWithText("1 task · 1 min").assertIsDisplayed()
        composeRule.onNodeWithText("Eat breakfast").assertDoesNotExist()
    }

    @Test
    fun `adding a task keeps a name typed before it, without opening the keyboard again`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))
        composeRule.startEditing()
        composeRule.onNodeWithText("Name").performTextReplacement("Early morning")
        composeRule.onNodeWithContentDescription("Add task").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("New task"))
        saveTask()

        composeRule.onNodeWithText("Name").assert(hasText("Early morning")).assertIsNotFocused()
        composeRule.onNodeWithText("(Untitled task)").assertIsDisplayed()
    }

    @Test
    fun `tapping save twice adds one task`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))
        openNewTask()
        composeRule.onNodeWithContentDescription("Save task")
            .performSemanticsAction(SemanticsActions.OnClick) { click -> repeat(2) { click() } }

        composeRule.waitUntilExactlyOneExists(hasText("1 task · 1 min"))
    }

    @Test
    fun `a task with a blank name is shown as untitled`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))
        openNewTask()
        saveTask()

        composeRule.waitUntilExactlyOneExists(hasText("(Untitled task)"))
    }

    @Test
    fun `back returns to the routine without adding a task`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))
        openNewTask()
        composeRule.onNodeWithText("Name").performTextInput("Shower")
        composeRule.onNodeWithContentDescription("Back").performClick()

        composeRule.waitUntilExactlyOneExists(hasText("No tasks yet"))
        composeRule.onNodeWithText("Name").assert(hasText("Morning"))
        composeRule.onNodeWithText("Shower").assertDoesNotExist()
    }

    @Test
    fun `a new task lasts a minute until another duration is picked`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))
        openNewTask()

        composeRule.onNodeWithContentDescription("Duration").assertTextEquals("1 min")
    }

    @Test
    fun `a task is saved with the duration picked for it`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))
        openNewTask()
        openDurationPicker()
        minutesWheel().performSemanticsAction(SemanticsActions.SetProgress) { setProgress ->
            val position = minutesWheel().fetchSemanticsNode().config[SemanticsProperties.ProgressBarRangeInfo]
            assertTrue(setProgress(position.current + 4))
        }
        composeRule.waitForIdle()
        composeRule.onNode(SemanticsMatcher.keyIsDefined(SemanticsActions.Dismiss))
            .performSemanticsAction(SemanticsActions.Dismiss)
        composeRule.waitUntilDoesNotExist(hasContentDescription("Minutes", substring = true))
        composeRule.onNodeWithContentDescription("Duration").assertTextEquals("5 min")
        saveTask()

        composeRule.waitUntilExactlyOneExists(hasText("1 task · 5 min"))
    }

    @Test
    fun `flicking a wheel down does not close the picker`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))
        openNewTask()
        openDurationPicker()
        minutesWheel().performTouchInput { swipeDown(durationMillis = 50) }
        composeRule.waitForIdle()

        minutesWheel().assertIsDisplayed()
    }
}
