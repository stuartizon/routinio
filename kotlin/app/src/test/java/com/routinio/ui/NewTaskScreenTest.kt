package com.routinio.ui

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsNotFocused
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.StateRestorationTester
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.routinio.data.Task
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** Choosing the icon of a new task. */
@RunWith(RobolectricTestRunner::class)
class NewTaskScreenTest {
    @get:Rule
    val composeRule = createComposeRule()

    private val saved = mutableListOf<Task>()

    private fun showNewTask() {
        composeRule.setContent { NewTaskScreen(onSave = { saved += it }, onBack = {}) }
    }

    private fun assertIcon(label: String) {
        composeRule.onNodeWithContentDescription("Icon")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, label))
    }

    private fun save() = composeRule.onNodeWithContentDescription("Save task").performClick()

    @Test
    fun `the icon is inside the name field`() {
        showNewTask()

        val field = composeRule.onNodeWithText("Name").getBoundsInRoot()
        val icon = composeRule.onNodeWithContentDescription("Icon").getBoundsInRoot()
        assertTrue("$icon should be inside $field", icon.left >= field.left && icon.right <= field.right)
        assertTrue("$icon should be inside $field", icon.top >= field.top && icon.bottom <= field.bottom)
    }

    @Test
    fun `a new task has a star until another icon is picked`() {
        showNewTask()

        assertIcon("Star")
        save()
        assertEquals("star", saved.single().icon)
    }

    @Test
    fun `a task is saved with the icon picked for it`() {
        showNewTask()
        composeRule.pickIcon("Toothbrush")

        assertIcon("Toothbrush")
        save()
        assertEquals("toothbrush", saved.single().icon)
    }

    @Test
    fun `picking an icon doesn't bring the keyboard back`() {
        showNewTask()
        composeRule.pickIcon("Toothbrush")

        composeRule.onNodeWithText("Name").assertIsNotFocused()
    }

    @Test
    fun `a picked icon survives the screen being recreated`() {
        val restoration = StateRestorationTester(composeRule)
        restoration.setContent { NewTaskScreen(onSave = {}, onBack = {}) }
        composeRule.pickIcon("Toothbrush")
        restoration.emulateSavedInstanceStateRestore()

        assertIcon("Toothbrush")
    }
}
