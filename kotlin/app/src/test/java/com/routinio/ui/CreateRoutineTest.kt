package com.routinio.ui

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextInput
import com.routinio.MainActivity
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** Creating a routine, from the home screen to the saved list, using the real activity and storage. */
@RunWith(RobolectricTestRunner::class)
class CreateRoutineTest {
    @get:Rule
    val composeRule = createAndroidComposeRule<MainActivity>()

    private fun openNewRoutine() {
        composeRule.onNodeWithContentDescription("Add routine").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("New routine"))
    }

    /** Adds a task from the new routine screen, and returns to it. */
    private fun addTask(name: String) {
        composeRule.onNodeWithContentDescription("Add task").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("New task"))
        composeRule.onNodeWithText("Name").performTextInput(name)
        composeRule.onNodeWithContentDescription("Save task").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("New routine"))
        composeRule.waitForIdle()
    }

    private fun save() {
        composeRule.onNodeWithContentDescription("Save routine").performClick()
    }

    @Test
    fun `an empty list explains how to add a routine`() {
        composeRule.waitUntilExactlyOneExists(hasText("No routines yet"))
        composeRule.onNodeWithText("Tap the + button to add your first routine.").assertIsDisplayed()
    }

    @Test
    fun `the name field is ready to type in`() {
        openNewRoutine()

        composeRule.onNodeWithText("Name").assertIsFocused()
    }

    @Test
    fun `saving opens the new routine`() {
        openNewRoutine()
        composeRule.onNodeWithText("Name").performTextInput("Morning")
        save()

        composeRule.waitUntilExactlyOneExists(hasText("No tasks yet"))
        composeRule.onNodeWithText("Morning").assertIsDisplayed()
        composeRule.onNodeWithContentDescription("Edit routine").assertIsDisplayed()
    }

    @Test
    fun `going back from a routine just saved shows it in the list`() {
        openNewRoutine()
        composeRule.onNodeWithText("Name").performTextInput("Morning")
        save()
        composeRule.waitUntilExactlyOneExists(hasText("No tasks yet"))
        composeRule.onNodeWithContentDescription("Back").performClick()

        composeRule.waitUntilExactlyOneExists(hasText("My Routines"))
        composeRule.onNodeWithText("Morning").assertIsDisplayed()
    }

    @Test
    fun `a routine with a blank name is shown as untitled`() {
        openNewRoutine()
        composeRule.onNodeWithText("Name").performTextInput("   ")
        save()

        composeRule.waitUntilExactlyOneExists(hasText("(Untitled routine)"))
    }

    @Test
    fun `a typed name survives the screen being resized`() {
        openNewRoutine()
        composeRule.onNodeWithText("Name").performTextInput("Morning")
        composeRule.activityRule.scenario.recreate()

        composeRule.waitUntilExactlyOneExists(hasText("Morning"))
    }

    @Test
    fun `a new routine explains how to add a task`() {
        openNewRoutine()

        composeRule.onNodeWithText("No tasks yet").assertIsDisplayed()
        composeRule.onNodeWithText("Tap the + button to add your first task.").assertIsDisplayed()
    }

    @Test
    fun `tasks can be added before the first save`() {
        openNewRoutine()
        composeRule.onNodeWithText("Name").performTextInput("Morning")
        addTask("Shower")
        addTask("Eat breakfast")

        composeRule.onNodeWithText("Name").assert(hasText("Morning"))
        composeRule.onNodeWithText("2 tasks · 2 min").assertIsDisplayed()
        composeRule.onNodeWithText("Shower").assertIsDisplayed()
        composeRule.onNodeWithText("Eat breakfast").assertIsDisplayed()
    }

    @Test
    fun `saving keeps the tasks with the routine and opens it`() {
        openNewRoutine()
        composeRule.onNodeWithText("Name").performTextInput("Morning")
        addTask("Shower")
        save()

        composeRule.waitUntilExactlyOneExists(hasEditButton)
        composeRule.waitForIdle()
        composeRule.onNodeWithText("Morning").assertIsDisplayed()
        composeRule.onNodeWithText("Shower").assertIsDisplayed()

        composeRule.onNodeWithContentDescription("Back").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("My Routines"))
        composeRule.waitForIdle()
        composeRule.onNodeWithText("1 task · 1 min").assertIsDisplayed()
    }

    @Test
    fun `a routine just saved can be edited again`() {
        openNewRoutine()
        composeRule.onNodeWithText("Name").performTextInput("Morning")
        save()
        composeRule.waitUntilExactlyOneExists(hasEditButton)
        composeRule.startEditing()

        composeRule.onNodeWithText("Edit routine").assertIsDisplayed()
        composeRule.onNodeWithText("Name").assert(hasText("Morning"))
    }

    @Test
    fun `tapping the add button twice opens one new routine`() {
        composeRule.onNodeWithContentDescription("Add routine")
            .performSemanticsAction(SemanticsActions.OnClick) { click -> repeat(2) { click() } }
        composeRule.waitUntilExactlyOneExists(hasText("New routine"))
        composeRule.onNodeWithText("Name").performTextInput("Morning")
        save()

        composeRule.waitUntilExactlyOneExists(hasEditButton)
        composeRule.onNodeWithText("Morning").assertIsDisplayed()
    }

    @Test
    fun `a new routine and its tasks survive Android closing the app in the background`() {
        openNewRoutine()
        composeRule.onNodeWithText("Name").performTextInput("Morning")
        addTask("Shower")
        composeRule.onNodeWithContentDescription("Add task").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("New task"))
        composeRule.runOnUiThread { composeRule.activity.viewModelStore.clear() }
        composeRule.activityRule.scenario.recreate()
        composeRule.waitUntilExactlyOneExists(hasText("New task"))
        composeRule.onNodeWithContentDescription("Save task").performClick()

        composeRule.waitUntilExactlyOneExists(hasText("New routine"))
        composeRule.waitForIdle()
        composeRule.onNodeWithText("Name").assert(hasText("Morning"))
        composeRule.onNodeWithText("Shower").assertIsDisplayed()
        composeRule.onNodeWithText("(Untitled task)").assertIsDisplayed()
    }
}
