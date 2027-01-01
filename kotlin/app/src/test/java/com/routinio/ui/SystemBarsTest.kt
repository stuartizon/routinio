package com.routinio.ui

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasScrollAction
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performSemanticsAction
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import com.routinio.MainActivity
import com.routinio.data.Routine
import com.routinio.data.newTask
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

private const val STATUS_BAR = 50
private const val NAVIGATION_BAR = 48
private const val CUTOUT = 60
private const val KEYBOARD = 250

/** That Android's own bars, a camera cutout and the keyboard don't cover what's on a screen. */
@RunWith(RobolectricTestRunner::class)
class SystemBarsTest {
    @get:Rule
    val composeRule = createAndroidComposeRule<MainActivity>()

    private val longRoutine =
        Routine(id = "1", name = "Morning", tasks = List(30) { newTask(id = "$it", name = "Task $it") })

    /** Robolectric has no bars of its own, so this tells the app about some. One pixel is one dp here. */
    private fun showInsets(
        bars: Insets = Insets.of(0, STATUS_BAR, 0, NAVIGATION_BAR),
        cutout: Insets = Insets.NONE,
        keyboard: Insets = Insets.NONE,
    ) {
        val insets = WindowInsetsCompat.Builder()
            .setInsets(WindowInsetsCompat.Type.statusBars(), Insets.of(0, bars.top, 0, 0))
            .setInsets(WindowInsetsCompat.Type.navigationBars(), Insets.of(bars.left, 0, bars.right, bars.bottom))
            .setInsets(WindowInsetsCompat.Type.displayCutout(), cutout)
            .setInsets(WindowInsetsCompat.Type.ime(), keyboard)
            .build()
        composeRule.runOnUiThread {
            ViewCompat.dispatchApplyWindowInsets(composeRule.activity.window.decorView, insets)
        }
        composeRule.waitForIdle()
    }

    private fun windowHeight() = composeRule.activity.window.decorView.height

    private fun windowWidth() = composeRule.activity.window.decorView.width

    private fun SemanticsNodeInteraction.bounds() = fetchSemanticsNode().boundsInWindow

    private fun assertBelowStatusBar(node: SemanticsNodeInteraction) {
        val top = node.bounds().top
        assertTrue("Expected to start below $STATUS_BAR but was at $top", top >= STATUS_BAR)
    }

    private fun assertEndsAbove(node: SemanticsNodeInteraction, covered: Int) {
        val bottom = node.bounds().bottom
        val limit = windowHeight() - covered
        assertTrue("Expected to end above $limit but was at $bottom", bottom <= limit)
    }

    @Test
    fun `the home screen is clear of the bars`() {
        showInsets()

        assertBelowStatusBar(composeRule.onNodeWithText("My Routines"))
        assertEndsAbove(composeRule.onNodeWithText("New routine"), NAVIGATION_BAR)
    }

    @Test
    fun `a routine is clear of the bars`() {
        composeRule.openRoutine(longRoutine)
        showInsets()

        assertBelowStatusBar(composeRule.onNodeWithContentDescription("Back"))
        assertBelowStatusBar(composeRule.onNodeWithContentDescription("Edit routine"))
    }

    @Test
    fun `the add button is clear of the navigation bar`() {
        composeRule.openRoutine(longRoutine)
        composeRule.startEditing()
        showInsets()

        assertEndsAbove(composeRule.onNodeWithText("Add task"), NAVIGATION_BAR)
    }

    @Test
    fun `the add button is clear of the keyboard`() {
        composeRule.openRoutine(longRoutine)
        composeRule.startEditing()
        showInsets(keyboard = Insets.of(0, 0, 0, KEYBOARD))

        assertEndsAbove(composeRule.onNodeWithText("Add task"), KEYBOARD)
    }

    @Test
    fun `the last task can be scrolled clear of the navigation bar and add button`() {
        composeRule.openRoutine(longRoutine)
        composeRule.startEditing()
        showInsets()
        composeRule.onNode(hasScrollAction() and !hasSetTextAction())
            .performSemanticsAction(SemanticsActions.ScrollBy) { it(0f, 100_000f) }
        composeRule.waitForIdle()

        val lastTask = composeRule.onNodeWithText("Task 29").bounds()
        val addButton = composeRule.onNodeWithText("Add task").bounds()
        assertTrue(lastTask.bottom <= addButton.top)
    }

    @Test
    @Config(qualifiers = "w800dp-h360dp-land")
    fun `a routine is clear of a cutout at the side`() {
        composeRule.openRoutine(longRoutine)
        composeRule.startEditing()
        showInsets(cutout = Insets.of(CUTOUT, 0, CUTOUT, 0))

        assertTrue(composeRule.onNodeWithContentDescription("Back").bounds().left >= CUTOUT)
        assertTrue(composeRule.onNodeWithText("Task 0").bounds().left >= CUTOUT)
        assertTrue(composeRule.onNodeWithText("Add task").bounds().right <= windowWidth() - CUTOUT)
    }

    @Test
    @Config(qualifiers = "w320dp-h480dp", fontScale = 2f)
    fun `the name field is clear of the keyboard on a small phone with large text`() {
        composeRule.openNewRoutine()
        showInsets(keyboard = Insets.of(0, 0, 0, KEYBOARD))

        assertBelowStatusBar(composeRule.onNodeWithContentDescription("Save routine"))
        assertEndsAbove(composeRule.onNodeWithText("Name"), KEYBOARD)
    }

    @Test
    @Config(qualifiers = "w320dp-h480dp", fontScale = 2f)
    fun `a new task can be scrolled clear of the keyboard on a small phone with large text`() {
        composeRule.openRoutine(longRoutine)
        composeRule.startEditing()
        composeRule.onNodeWithText("Add task").performClick()
        composeRule.waitUntilExactlyOneExists(hasContentDescription("Save task"))
        showInsets(keyboard = Insets.of(0, 0, 0, KEYBOARD))

        composeRule.onNodeWithContentDescription("Duration").performScrollTo()

        assertEndsAbove(composeRule.onNodeWithContentDescription("Duration"), KEYBOARD)
    }

    private fun assertDarkBarIcons(expected: Boolean) {
        val window = composeRule.activity.window
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        if (expected) {
            assertTrue(controller.isAppearanceLightStatusBars)
            assertTrue(controller.isAppearanceLightNavigationBars)
        } else {
            assertFalse(controller.isAppearanceLightStatusBars)
            assertFalse(controller.isAppearanceLightNavigationBars)
        }
    }

    @Test
    @Config(qualifiers = "notnight")
    fun `the bars have dark icons in the light theme`() = assertDarkBarIcons(true)

    @Test
    @Config(qualifiers = "night")
    fun `the bars have light icons in the dark theme`() = assertDarkBarIcons(false)
}
