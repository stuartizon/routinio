package com.routinio.ui

import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import com.routinio.MainActivity
import com.routinio.data.Routine
import com.routinio.data.newTask
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** Adding a task from an open routine, using the real activity and storage. */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
class AddTaskTest {
    @get:Rule
    val composeRule = createAndroidComposeRule<MainActivity>()

    private val shower = newTask(id = "a", name = "Shower")

    private fun openNewTask() {
        composeRule.onNodeWithContentDescription("Add task").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("New task"))
    }

    private fun save() {
        composeRule.onNodeWithContentDescription("Save task").performClick()
    }

    @Test
    fun `an empty routine explains how to add a task`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))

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
        save()

        composeRule.waitUntilExactlyOneExists(hasText("2 tasks · 2 min"))
        val first = composeRule.onNodeWithText("Shower").getBoundsInRoot()
        val second = composeRule.onNodeWithText("Eat breakfast").getBoundsInRoot()
        assertTrue(first.bottom <= second.top)
    }

    @Test
    fun `a task with a blank name is shown as untitled`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))
        openNewTask()
        save()

        composeRule.waitUntilExactlyOneExists(hasText("(Untitled task)"))
    }

    @Test
    fun `back returns to the routine without adding a task`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))
        openNewTask()
        composeRule.onNodeWithText("Name").performTextInput("Shower")
        composeRule.onNodeWithContentDescription("Back").performClick()

        composeRule.waitUntilExactlyOneExists(hasText("No tasks yet"))
        composeRule.onNodeWithText("Morning").assertIsDisplayed()
        composeRule.onNodeWithText("Shower").assertDoesNotExist()
    }
}
