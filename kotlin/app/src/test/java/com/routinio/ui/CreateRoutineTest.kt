package com.routinio.ui

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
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
    fun `saving opens the new routine, ready for its first task`() {
        openNewRoutine()
        composeRule.onNodeWithText("Name").performTextInput("Morning")
        save()

        composeRule.waitUntilExactlyOneExists(hasText("No tasks yet"))
        composeRule.onNodeWithText("Morning").assertIsDisplayed()
        composeRule.onNodeWithContentDescription("Add task").assertIsDisplayed()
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
    fun `going back does not add a routine`() {
        openNewRoutine()
        composeRule.onNodeWithText("Name").performTextInput("Morning")
        composeRule.onNodeWithContentDescription("Back").performClick()

        composeRule.waitUntilExactlyOneExists(hasText("No routines yet"))
    }

    @Test
    fun `a typed name survives the screen being resized`() {
        openNewRoutine()
        composeRule.onNodeWithText("Name").performTextInput("Morning")
        composeRule.activityRule.scenario.recreate()

        composeRule.waitUntilExactlyOneExists(hasText("Morning"))
    }
}
