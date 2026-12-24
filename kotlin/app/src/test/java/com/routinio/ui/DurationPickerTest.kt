package com.routinio.ui

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.hapticfeedback.HapticFeedback
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeUp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class DurationPickerTest {
    @get:Rule
    val composeRule = createComposeRule()

    private val vibrations = mutableListOf<HapticFeedbackType>()
    private var picked: Int? = null

    private fun showPicker(durationSeconds: Int) {
        val haptics = object : HapticFeedback {
            override fun performHapticFeedback(hapticFeedbackType: HapticFeedbackType) {
                vibrations += hapticFeedbackType
            }
        }
        composeRule.setContent {
            CompositionLocalProvider(LocalHapticFeedback provides haptics) {
                DurationPicker(initialSeconds = durationSeconds, onDurationChange = { picked = it })
            }
        }
    }

    private fun wheel(label: String) = composeRule.onNode(hasContentDescription(label, substring = true))

    private fun SemanticsNodeInteraction.value() =
        fetchSemanticsNode().config.getOrNull(SemanticsProperties.StateDescription)

    /** Moves a wheel the way a screen reader does, by a number of values up or down. */
    private fun turn(label: String, by: Int) {
        val position = wheel(label).fetchSemanticsNode().config[SemanticsProperties.ProgressBarRangeInfo].current
        wheel(label).performSemanticsAction(SemanticsActions.SetProgress) { setProgress ->
            assertTrue(setProgress(position + by))
        }
        composeRule.waitForIdle()
    }

    @Test
    fun `starts at the current duration`() {
        showPicker(2 * 3600 + 15 * 60 + 40)

        assertEquals("2 hr", wheel("Hours").value())
        assertEquals("15 min", wheel("Minutes").value())
        assertEquals("40 sec", wheel("Seconds").value())
    }

    @Test
    fun `each wheel changes its own part of the duration`() {
        showPicker(60)

        turn("Hours", by = 1)
        assertEquals(3660, picked)
        turn("Minutes", by = 2)
        assertEquals(3780, picked)
        turn("Seconds", by = 1)
        assertEquals(3785, picked)
    }

    @Test
    fun `the longest duration is 9 hours 59 minutes and 55 seconds`() {
        showPicker(9 * 3600 + 59 * 60 + 50)

        turn("Seconds", by = 1)
        assertEquals(35995, picked)

        // Past the end, each wheel starts again from zero.
        turn("Hours", by = 1)
        assertEquals("0 hr", wheel("Hours").value())
        turn("Minutes", by = 1)
        assertEquals("0 min", wheel("Minutes").value())
    }

    @Test
    fun `turning every wheel to zero moves the seconds to the shortest duration`() {
        showPicker(60)

        turn("Minutes", by = -1)

        assertEquals("0 min", wheel("Minutes").value())
        assertEquals("5 sec", wheel("Seconds").value())
        assertEquals(5, picked)
    }

    @Test
    fun `the seconds can't stay at zero however often they are turned back`() {
        showPicker(5)

        repeat(2) { turn("Seconds", by = -1) }

        assertEquals("5 sec", wheel("Seconds").value())
        assertEquals(5, picked)
    }

    @Test
    fun `swiping a wheel picks another value`() {
        showPicker(60)

        wheel("Minutes").performTouchInput { swipeUp() }
        composeRule.waitForIdle()

        assertNotEquals("1 min", wheel("Minutes").value())
        assertTrue(picked!! > 60)
    }

    @Test
    fun `the phone vibrates lightly each time a value changes`() {
        showPicker(60)
        composeRule.waitForIdle()
        assertEquals(emptyList<HapticFeedbackType>(), vibrations)

        turn("Hours", by = 1)
        assertEquals(listOf(HapticFeedbackType.SegmentTick), vibrations)
        turn("Seconds", by = 1)
        assertEquals(List(2) { HapticFeedbackType.SegmentTick }, vibrations)
    }
}
