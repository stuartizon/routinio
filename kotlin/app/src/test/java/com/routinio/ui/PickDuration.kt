package com.routinio.ui

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.junit4.AndroidComposeTestRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performSemanticsAction
import com.routinio.MainActivity
import org.junit.Assert.assertTrue

/** Moves the minutes wheel of the open duration picker on by four. */
fun AndroidComposeTestRule<*, MainActivity>.pickFourMoreMinutes() {
    val wheel = onNodeWithContentDescription("Minutes", substring = true)
    wheel.performSemanticsAction(SemanticsActions.SetProgress) { setProgress ->
        val position = wheel.fetchSemanticsNode().config[SemanticsProperties.ProgressBarRangeInfo]
        assertTrue(setProgress(position.current + 4))
    }
    waitForIdle()
}

/** Closes the open duration picker, which keeps what was picked. */
fun AndroidComposeTestRule<*, MainActivity>.closeDurationPicker() {
    onNode(SemanticsMatcher.keyIsDefined(SemanticsActions.Dismiss)).performSemanticsAction(SemanticsActions.Dismiss)
    waitUntilDoesNotExist(hasContentDescription("Minutes", substring = true))
}
