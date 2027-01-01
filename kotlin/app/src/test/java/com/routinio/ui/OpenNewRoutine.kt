package com.routinio.ui

import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.AndroidComposeTestRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.routinio.MainActivity

/** Taps the home screen's floating button, which has the same words as the heading of the screen it opens. */
fun AndroidComposeTestRule<*, MainActivity>.openNewRoutine() {
    onNodeWithText("New routine").performClick()
    waitUntilExactlyOneExists(hasContentDescription("Save routine"))
    waitUntilDoesNotExist(hasText("My Routines"))
}
