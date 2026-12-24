package com.routinio.ui

import androidx.activity.BackEventCompat
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.routinio.MainActivity
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** What the screen being left looks like while Android's back button or back swipe is in progress. */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
class BackTransitionTest {
    @get:Rule
    val composeRule = createAndroidComposeRule<MainActivity>()

    /** How wide the screen being left is drawn at the end of the gesture, where 1 is full size. */
    private fun scaleAtEndOfBackFrom(edge: Int): Float {
        composeRule.onNodeWithContentDescription("Add routine").performClick()
        composeRule.waitUntilExactlyOneExists(hasText("New routine"))
        composeRule.waitForIdle()
        val field = composeRule.onNodeWithText("Name")
        val fullWidth = field.fetchSemanticsNode().boundsInRoot.width

        composeRule.runOnUiThread {
            val dispatcher = composeRule.activity.onBackPressedDispatcher
            dispatcher.dispatchOnBackStarted(BackEventCompat(0f, 0f, 0f, edge))
            dispatcher.dispatchOnBackProgressed(BackEventCompat(0f, 0f, 0.99f, edge))
        }
        composeRule.waitForIdle()

        return field.fetchSemanticsNode().boundsInRoot.width / fullWidth
    }

    @Test
    fun `the back button does not shrink the screen`() {
        assertEquals(1f, scaleAtEndOfBackFrom(BackEventCompat.EDGE_NONE), 0.001f)
    }

    @Test
    fun `a back swipe shrinks the screen only slightly`() {
        val scale = scaleAtEndOfBackFrom(BackEventCompat.EDGE_LEFT)

        assertTrue("Expected a slight shrink but the scale was $scale", scale in 0.89f..0.95f)
    }
}
