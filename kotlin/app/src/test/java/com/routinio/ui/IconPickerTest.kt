package com.routinio.ui

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.hapticfeedback.HapticFeedback
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsNotSelected
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasScrollToNodeAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isHeading
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performScrollToNode
import androidx.compose.ui.test.performTextClearance
import androidx.compose.ui.test.performTextInput
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class IconPickerTest {
    @get:Rule
    val composeRule = createComposeRule()

    private val vibrations = mutableListOf<HapticFeedbackType>()
    private val picked = mutableListOf<String>()

    private fun showPicker(selected: String = "star") {
        val haptics = object : HapticFeedback {
            override fun performHapticFeedback(hapticFeedbackType: HapticFeedbackType) {
                vibrations += hapticFeedbackType
            }
        }
        composeRule.setContent {
            CompositionLocalProvider(LocalHapticFeedback provides haptics) {
                IconPicker(selected = selected, onPick = { picked += it })
            }
        }
    }

    private fun search(text: String) = composeRule.onNodeWithText("Search icons").performTextInput(text)

    private fun icon(label: String) = composeRule.onNodeWithContentDescription(label)

    private fun heading(category: String) = composeRule.onNode(hasText(category) and isHeading())

    private fun shortcut(category: String) = composeRule.onNode(hasText(category) and hasClickAction())

    @Test
    fun `icons are grouped under their categories`() {
        showPicker()

        heading("General").assertIsDisplayed()
        icon("Star").assertIsDisplayed()
        heading("Morning & sleep").assertIsDisplayed()
        icon("Alarm clock").assertIsDisplayed()
    }

    @Test
    fun `tapping a category goes to its icons`() {
        showPicker()
        heading("Health").assertDoesNotExist()

        shortcut("Health").performScrollTo().performClick()

        heading("Health").assertIsDisplayed()
        icon("Stethoscope").assertIsDisplayed()
    }

    @Test
    fun `the last category can be reached by scrolling`() {
        showPicker()

        composeRule.onNode(hasScrollToNodeAction()).performScrollToNode(hasText("Social & other"))

        heading("Social & other").assertIsDisplayed()
    }

    @Test
    fun `searching shows only what matches, without categories`() {
        showPicker()
        search("teeth")

        icon("Toothbrush").assertIsDisplayed()
        icon("Star").assertDoesNotExist()
        heading("Hygiene").assertDoesNotExist()
        shortcut("Hygiene").assertDoesNotExist()
    }

    @Test
    fun `results start from the top, however far down the icons were`() {
        showPicker()
        shortcut("Health").performScrollTo().performClick()
        search("o")

        icon(searchTaskIcons("o").first().label).assertIsDisplayed()
    }

    @Test
    fun `clearing the search brings the categories back`() {
        showPicker()
        search("teeth")
        composeRule.onNodeWithContentDescription("Clear search").performClick()

        heading("General").assertIsDisplayed()
        composeRule.onNodeWithContentDescription("Clear search").assertDoesNotExist()
    }

    @Test
    fun `a search without results says so`() {
        showPicker()
        search("xyzzy")
        composeRule.onNodeWithText("No icons found").assertIsDisplayed()

        composeRule.onNodeWithText("Search icons").performTextClearance()
        composeRule.onNodeWithText("No icons found").assertDoesNotExist()
    }

    @Test
    fun `picking an icon vibrates the phone`() {
        showPicker()
        composeRule.waitForIdle()
        assertEquals(emptyList<HapticFeedbackType>(), vibrations)

        icon("Alarm clock").performClick()

        assertEquals(listOf("alarm-clock"), picked)
        assertEquals(listOf(HapticFeedbackType.VirtualKey), vibrations)
    }

    @Test
    fun `the current icon is marked`() {
        showPicker(selected = "fire")

        icon("Fire").assertIsSelected()
        icon("Star").assertIsNotSelected()
    }
}
