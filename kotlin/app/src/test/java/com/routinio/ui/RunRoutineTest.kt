package com.routinio.ui

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasProgressBarRangeInfo
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.text.TextLayoutResult
import com.routinio.MainActivity
import com.routinio.data.Routine
import com.routinio.data.newTask
import java.time.Duration
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowSystemClock

/** Running a routine one task at a time, using the real activity and storage. */
@RunWith(RobolectricTestRunner::class)
class RunRoutineTest {
    @get:Rule
    val composeRule = createAndroidComposeRule<MainActivity>()

    private val shower = newTask(id = "a", name = "Shower", durationSeconds = 600)
    private val breakfast = newTask(id = "b", name = "Eat breakfast", durationSeconds = 930)
    private val morning = Routine(id = "1", name = "Morning", tasks = listOf(shower, breakfast))

    private val hasAnyProgressBar = SemanticsMatcher.keyIsDefined(SemanticsProperties.ProgressBarRangeInfo)
    private val hasCompleteButton = hasContentDescription("Mark task complete")

    private fun start(routine: Routine) {
        composeRule.openRoutine(routine)
        composeRule.onNodeWithContentDescription("Start Morning").performClick()
        composeRule.waitUntilExactlyOneExists(hasCompleteButton)
        composeRule.waitForIdle()
    }

    private fun completeTask() {
        composeRule.onNode(hasCompleteButton).performClick()
        composeRule.waitForIdle()
    }

    private fun pause() {
        composeRule.onNodeWithContentDescription("Pause").performClick()
        composeRule.waitForIdle()
    }

    private fun resume() {
        composeRule.onNodeWithContentDescription("Resume").performClick()
        composeRule.waitForIdle()
    }

    /** Moves on both the phone's clock and the one that wakes up the screen. */
    private fun letPass(seconds: Long) {
        ShadowSystemClock.advanceBy(Duration.ofSeconds(seconds))
        composeRule.mainClock.advanceTimeBy(1000)
        composeRule.waitForIdle()
    }

    private fun assertProgress(fraction: Float) {
        composeRule.onNode(hasProgressBarRangeInfo(ProgressBarRangeInfo(fraction, 0f..1f))).assertIsDisplayed()
    }

    private fun isRed(text: String): Boolean {
        val layouts = mutableListOf<TextLayoutResult>()
        composeRule.onNodeWithText(text).performSemanticsAction(SemanticsActions.GetTextLayoutResult) { it(layouts) }
        val color: Color = layouts.single().layoutInput.style.color
        return color.red > 0.6f && color.green < 0.3f && color.blue < 0.3f
    }

    @Test
    fun `counts the first task down`() {
        start(morning)

        composeRule.onNodeWithText("Shower").assertIsDisplayed()
        composeRule.onNodeWithText("Eat breakfast").assertDoesNotExist()
        composeRule.onNodeWithText("10:00").assertIsDisplayed()

        letPass(seconds = 1)
        composeRule.onNodeWithText("9:59").assertIsDisplayed()

        letPass(seconds = 599)
        composeRule.onNodeWithText("0:00").assertIsDisplayed()
    }

    @Test
    @Config(qualifiers = "notnight")
    fun `counts up in red once the time is up, without moving on`() {
        start(morning)
        assertFalse(isRed("10:00"))

        letPass(seconds = 665)

        assertTrue(isRed("+1:05"))
        composeRule.onNodeWithText("Shower").assertIsDisplayed()
    }

    @Test
    fun `shows hours for times of an hour or more`() {
        start(morning.copy(tasks = listOf(shower.copy(durationSeconds = 5400))))
        composeRule.onNodeWithText("1:30:00").assertIsDisplayed()

        letPass(seconds = 1800)
        composeRule.onNodeWithText("1:00:00").assertIsDisplayed()

        letPass(seconds = 1)
        composeRule.onNodeWithText("59:59").assertIsDisplayed()

        letPass(seconds = 3599 + 3661)
        composeRule.onNodeWithText("+1:01:01").assertIsDisplayed()
    }

    @Test
    fun `completing a task starts the next one with its full time`() {
        start(morning)
        letPass(seconds = 700)

        completeTask()

        composeRule.onNodeWithText("Shower").assertDoesNotExist()
        composeRule.onNodeWithText("Eat breakfast").assertIsDisplayed()
        composeRule.onNodeWithText("15:30").assertIsDisplayed()

        letPass(seconds = 1)
        composeRule.onNodeWithText("15:29").assertIsDisplayed()
    }

    @Test
    fun `pausing holds the time until resumed`() {
        start(morning)
        composeRule.onNodeWithText("Paused").assertDoesNotExist()
        letPass(seconds = 30)

        pause()
        letPass(seconds = 300)
        composeRule.onNodeWithText("9:30").assertIsDisplayed()
        composeRule.onNodeWithText("Paused").assertIsDisplayed()

        resume()
        composeRule.onNodeWithText("9:30").assertIsDisplayed()
        composeRule.onNodeWithText("Paused").assertDoesNotExist()

        letPass(seconds = 1)
        composeRule.onNodeWithText("9:29").assertIsDisplayed()
    }

    @Test
    fun `pausing more than once leaves out every pause`() {
        start(morning)

        repeat(3) {
            letPass(seconds = 10)
            pause()
            letPass(seconds = 60)
            resume()
        }

        composeRule.onNodeWithText("9:30").assertIsDisplayed()
    }

    @Test
    fun `pausing holds overtime`() {
        start(morning)
        letPass(seconds = 665)

        pause()
        letPass(seconds = 300)

        composeRule.onNodeWithText("+1:05").assertIsDisplayed()
    }

    @Test
    fun `completing a paused task starts the next one unpaused`() {
        start(morning)
        pause()
        letPass(seconds = 300)

        completeTask()

        composeRule.onNodeWithText("15:30").assertIsDisplayed()
        composeRule.onNodeWithText("Paused").assertDoesNotExist()
        composeRule.onNodeWithContentDescription("Pause").assertIsDisplayed()

        letPass(seconds = 1)
        composeRule.onNodeWithText("15:29").assertIsDisplayed()
    }

    @Test
    fun `stays paused when Android recreates the screen`() {
        start(morning)
        letPass(seconds = 30)
        pause()

        composeRule.activityRule.scenario.recreate()
        composeRule.waitUntilExactlyOneExists(hasText("Paused"))
        letPass(seconds = 300)

        composeRule.onNodeWithText("9:30").assertIsDisplayed()
    }

    @Test
    fun `completing the last task returns to the routine`() {
        start(morning)
        completeTask()

        completeTask()

        composeRule.waitUntilExactlyOneExists(hasEditButton)
        composeRule.onNode(hasCompleteButton).assertDoesNotExist()
    }

    @Test
    fun `a progress bar shows how many tasks are done`() {
        start(morning)
        assertProgress(0f)

        completeTask()
        assertProgress(0.5f)
    }

    @Test
    fun `a single task has no progress bar`() {
        start(morning.copy(tasks = listOf(shower)))

        composeRule.onNode(hasAnyProgressBar).assertDoesNotExist()
    }

    @Test
    fun `a screen reader says what the time means`() {
        start(morning)
        composeRule.onNodeWithContentDescription("10 min left").assertIsDisplayed()

        letPass(seconds = 665)
        composeRule.onNodeWithContentDescription("1 min 5 sec over").assertIsDisplayed()
    }

    @Test
    fun `an unnamed task has a placeholder`() {
        start(morning.copy(tasks = listOf(shower.copy(name = " "))))

        composeRule.onNodeWithText("(Untitled task)").assertIsDisplayed()
    }

    @Test
    fun `carries on when Android recreates the screen`() {
        start(morning)
        completeTask()
        letPass(seconds = 30)

        composeRule.activityRule.scenario.recreate()

        composeRule.waitUntilExactlyOneExists(hasText("Eat breakfast"))
        composeRule.onNodeWithText("15:00").assertIsDisplayed()
    }

    @Test
    fun `a routine without tasks asks for some instead of starting`() {
        composeRule.openRoutine(Routine(id = "1", name = "Morning"))

        composeRule.onNodeWithContentDescription("Start Morning").performClick()

        composeRule.waitUntilExactlyOneExists(hasText("Add a task to start this routine."))
        composeRule.onNode(hasCompleteButton).assertDoesNotExist()
    }

    @Test
    fun `the start button gives way to the add button in edit mode`() {
        composeRule.openRoutine(morning)
        composeRule.onNodeWithContentDescription("Add task").assertDoesNotExist()

        composeRule.startEditing()

        composeRule.onNodeWithContentDescription("Start Morning").assertDoesNotExist()
        composeRule.onNodeWithContentDescription("Add task").assertIsDisplayed()
    }
}
