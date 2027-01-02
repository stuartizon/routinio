package com.routinio.ui

import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.ComposeTestRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput

/** Opens the icon picker and picks the icon called [label], which closes it again. */
fun ComposeTestRule.pickIcon(label: String) {
    onNodeWithContentDescription("Icon").performClick()
    waitUntilExactlyOneExists(hasText("Search icons"))
    onNodeWithText("Search icons").performTextInput(label)
    onNodeWithContentDescription(label).performClick()
    waitUntilDoesNotExist(hasText("Search icons"))
}
