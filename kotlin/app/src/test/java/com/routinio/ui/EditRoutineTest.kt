package com.routinio.ui

import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTextReplacement
import com.routinio.MainActivity
import com.routinio.data.Routine
import com.routinio.data.newTask
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** Changing a routine in edit mode, using the real activity and storage. */
@RunWith(RobolectricTestRunner::class)
class EditRoutineTest {
    @get:Rule
    val composeRule = createAndroidComposeRule<MainActivity>()

    private val morning = Routine(id = "1", name = "Morning", tasks = listOf(newTask(id = "a", name = "Shower")))

    private fun rename(name: String) {
        composeRule.onNodeWithText("Name").performTextReplacement(name)
    }

    private fun save() {
        composeRule.onNodeWithContentDescription("Save routine").performClick()
        composeRule.waitUntilExactlyOneExists(hasEditButton)
    }

    private fun goBackHome() {
        composeRule.onNodeWithContentDescription("Back").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("My Routines"))
        composeRule.waitForIdle()
    }

    @Test
    fun `the pencil opens edit mode with the name ready to change`() {
        composeRule.openRoutine(morning)
        composeRule.startEditing()

        composeRule.onNodeWithText("Name").assert(hasText("Morning")).assertIsFocused()
        composeRule.onNodeWithText("Shower").assertIsDisplayed()
    }

    @Test
    fun `typing continues from the end of the name`() {
        composeRule.openRoutine(morning)
        composeRule.startEditing()
        composeRule.onNodeWithText("Name").performTextInput(" run")

        composeRule.onNodeWithText("Name").assert(hasText("Morning run"))
    }

    @Test
    fun `saving shows the new name on the routine, which is read-only again`() {
        composeRule.openRoutine(morning)
        composeRule.startEditing()
        rename("Early morning")
        save()

        composeRule.onNodeWithText("Early morning").assertIsDisplayed()
        composeRule.onNodeWithText("Shower").assertIsDisplayed()
        composeRule.onNode(hasSetTextAction()).assertDoesNotExist()
    }

    @Test
    fun `saving shows the new name in the list`() {
        composeRule.openRoutine(morning)
        composeRule.startEditing()
        rename("Early morning")
        save()
        goBackHome()

        composeRule.onNodeWithText("Early morning").assertIsDisplayed()
        composeRule.onNodeWithText("Morning").assertDoesNotExist()
    }

    @Test
    fun `leaving without saving keeps the old name`() {
        composeRule.openRoutine(morning)
        composeRule.startEditing()
        rename("Early morning")
        goBackHome()

        composeRule.onNodeWithText("Morning").assertIsDisplayed()
        composeRule.onNodeWithText("Early morning").assertDoesNotExist()
    }

    @Test
    fun `a routine left while editing opens read-only`() {
        composeRule.openRoutine(morning)
        composeRule.startEditing()
        goBackHome()
        composeRule.onNodeWithText("Morning").performClick()

        composeRule.waitUntilExactlyOneExists(hasEditButton)
        composeRule.onNode(hasSetTextAction()).assertDoesNotExist()
    }

    @Test
    fun `clearing the name shows the routine as untitled`() {
        composeRule.openRoutine(morning)
        composeRule.startEditing()
        rename("")
        save()

        composeRule.onNodeWithText("(Untitled routine)").assertIsDisplayed()
    }

    @Test
    fun `a new name survives Android closing the app in the background`() {
        composeRule.openRoutine(morning)
        composeRule.startEditing()
        rename("Early morning")
        composeRule.runOnUiThread { composeRule.activity.viewModelStore.clear() }
        composeRule.activityRule.scenario.recreate()

        composeRule.waitUntilExactlyOneExists(hasText("Early morning"))
        save()
        composeRule.onNodeWithText("Early morning").assertIsDisplayed()
    }
}
