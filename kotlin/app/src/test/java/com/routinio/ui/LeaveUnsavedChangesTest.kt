package com.routinio.ui

import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTextReplacement
import androidx.lifecycle.Lifecycle
import com.routinio.MainActivity
import com.routinio.data.Routine
import com.routinio.data.newTask
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** Being asked about unsaved changes on the way out of a screen, using the real activity and storage. */
@RunWith(RobolectricTestRunner::class)
class LeaveUnsavedChangesTest {
    @get:Rule
    val composeRule = createAndroidComposeRule<MainActivity>()

    private val morning = Routine(id = "1", name = "Morning", tasks = listOf(newTask(id = "a", name = "Shower")))
    private val question = hasText("Discard changes?")

    private fun editMorning() {
        composeRule.openRoutine(morning)
        composeRule.startEditing()
    }

    private fun openNewTask() {
        composeRule.onNodeWithText("Add task").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("New task"))
    }

    private fun addShower() {
        openNewTask()
        typeName("Shower")
        composeRule.onNodeWithContentDescription("Save task").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("New routine"))
        composeRule.waitForIdle()
    }

    private fun typeName(name: String) {
        composeRule.onNodeWithText("Name").performTextReplacement(name)
    }

    private fun tapBackArrow() {
        composeRule.onNodeWithContentDescription("Back").performClick()
        composeRule.waitForIdle()
    }

    private fun useAndroidsBack() {
        // Unlike a tap in a test, this wouldn't wait for what was just typed to take effect.
        composeRule.waitForIdle()
        composeRule.runOnUiThread { composeRule.activity.onBackPressedDispatcher.onBackPressed() }
        composeRule.waitForIdle()
    }

    private fun answer(choice: String) {
        composeRule.onNodeWithText(choice).performClick()
        composeRule.waitUntilDoesNotExist(question)
    }

    private fun waitForHome() {
        composeRule.waitUntilExactlyOneExists(hasText("My Routines"))
        composeRule.waitForIdle()
    }

    private fun waitForEditMode() {
        composeRule.waitUntilExactlyOneExists(hasText("Edit routine"))
        composeRule.waitForIdle()
    }

    @Test
    fun `the back arrow asks what to do with a changed routine`() {
        editMorning()
        typeName("Early morning")
        tapBackArrow()

        composeRule.onNode(question).assertIsDisplayed()
        composeRule.onNodeWithText("Cancel").assertIsDisplayed()
        composeRule.onNodeWithText("Discard").assertIsDisplayed()
        composeRule.onNodeWithText("Save").assertIsDisplayed()
    }

    @Test
    fun `Android's own back asks too`() {
        editMorning()
        typeName("Early morning")
        useAndroidsBack()

        composeRule.onNode(question).assertIsDisplayed()
    }

    @Test
    fun `Android's own back still asks after switching to another app and returning`() {
        editMorning()
        typeName("Early morning")
        composeRule.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        composeRule.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        useAndroidsBack()

        composeRule.onNode(question).assertIsDisplayed()
    }

    @Test
    fun `cancelling keeps the changes on screen`() {
        editMorning()
        typeName("Early morning")
        tapBackArrow()
        answer("Cancel")

        composeRule.onNodeWithText("Name").assert(hasText("Early morning"))
    }

    @Test
    fun `discarding goes to the list with the old name`() {
        editMorning()
        typeName("Early morning")
        tapBackArrow()
        answer("Discard")
        waitForHome()

        composeRule.onNodeWithText("Morning").assertIsDisplayed()
        composeRule.onNodeWithText("Early morning").assertDoesNotExist()
    }

    @Test
    fun `saving goes to the list with the new name`() {
        editMorning()
        typeName("Early morning")
        tapBackArrow()
        answer("Save")
        waitForHome()

        composeRule.waitUntilExactlyOneExists(hasText("Early morning"))
        composeRule.onNodeWithText("Morning").assertDoesNotExist()
    }

    @Test
    fun `an added task counts as a change to the routine`() {
        editMorning()
        openNewTask()
        composeRule.onNodeWithContentDescription("Save task").performClick()
        waitForEditMode()
        tapBackArrow()

        composeRule.onNode(question).assertIsDisplayed()
    }

    @Test
    fun `editing without changing anything does not ask`() {
        editMorning()
        useAndroidsBack()
        waitForHome()

        composeRule.onNode(question).assertDoesNotExist()
    }

    @Test
    fun `typing the old name again does not ask`() {
        editMorning()
        typeName("Early morning")
        typeName("Morning")
        tapBackArrow()
        waitForHome()

        composeRule.onNode(question).assertDoesNotExist()
    }

    @Test
    fun `a routine does not ask once it's saved`() {
        editMorning()
        typeName("Early morning")
        composeRule.onNodeWithContentDescription("Save routine").performClick()
        composeRule.waitUntilExactlyOneExists(hasEditButton)
        tapBackArrow()
        waitForHome()

        composeRule.onNode(question).assertDoesNotExist()
    }

    @Test
    fun `the question survives the screen being resized`() {
        editMorning()
        typeName("Early morning")
        tapBackArrow()
        composeRule.activityRule.scenario.recreate()

        composeRule.waitUntilExactlyOneExists(question)
    }

    @Test
    fun `leaving a new routine asks, even if nothing was typed`() {
        composeRule.openNewRoutine()
        useAndroidsBack()

        composeRule.onNode(question).assertIsDisplayed()
    }

    @Test
    fun `discarding a new routine goes to the list without it`() {
        composeRule.openNewRoutine()
        typeName("Morning")
        tapBackArrow()
        answer("Discard")

        composeRule.waitUntilExactlyOneExists(hasText("No routines yet"))
    }

    @Test
    fun `discarding a new routine drops its tasks too`() {
        composeRule.openNewRoutine()
        addShower()
        tapBackArrow()
        answer("Discard")
        composeRule.waitUntilExactlyOneExists(hasText("No routines yet"))
        composeRule.openNewRoutine()

        composeRule.onNodeWithText("No tasks yet").assertIsDisplayed()
        composeRule.onNodeWithText("Shower").assertDoesNotExist()
    }

    @Test
    fun `saving a new routine on the way out keeps its tasks`() {
        composeRule.openNewRoutine()
        addShower()
        tapBackArrow()
        answer("Save")
        waitForHome()

        composeRule.waitUntilExactlyOneExists(hasText("1 task · 1 min"))
    }

    @Test
    fun `saving a new routine on the way out goes to the list, not the routine`() {
        composeRule.openNewRoutine()
        typeName("Morning")
        tapBackArrow()
        answer("Save")
        waitForHome()

        composeRule.waitUntilExactlyOneExists(hasText("Morning"))
    }

    @Test
    fun `discarding a new task returns to the routine without it`() {
        editMorning()
        openNewTask()
        composeRule.onNodeWithText("Name").performTextInput("Eat breakfast")
        useAndroidsBack()
        composeRule.onNode(question).assertIsDisplayed()
        answer("Discard")
        waitForEditMode()

        composeRule.onNode(hasSetTextAction()).assert(hasText("Morning"))
        composeRule.onNodeWithText("Eat breakfast").assertDoesNotExist()
    }

    @Test
    fun `saving a new task on the way out adds it to the routine`() {
        editMorning()
        openNewTask()
        composeRule.onNodeWithText("Name").performTextInput("Eat breakfast")
        tapBackArrow()
        answer("Save")
        waitForEditMode()

        composeRule.onNodeWithText("Eat breakfast").assertIsDisplayed()
    }

    @Test
    fun `a new task with only its duration changed asks too`() {
        editMorning()
        openNewTask()
        composeRule.onNodeWithContentDescription("Duration").performClick()
        composeRule.waitUntilExactlyOneExists(hasContentDescription("Minutes", substring = true))
        composeRule.pickFourMoreMinutes()
        composeRule.closeDurationPicker()
        tapBackArrow()

        composeRule.onNode(question).assertIsDisplayed()
    }

    @Test
    fun `a new task with only its icon changed asks too`() {
        editMorning()
        openNewTask()
        composeRule.pickIcon("Shower")
        tapBackArrow()

        composeRule.onNode(question).assertIsDisplayed()
    }

    @Test
    fun `leaving an untouched new task does not ask`() {
        editMorning()
        openNewTask()
        useAndroidsBack()
        waitForEditMode()

        composeRule.onNode(question).assertDoesNotExist()
    }
}
