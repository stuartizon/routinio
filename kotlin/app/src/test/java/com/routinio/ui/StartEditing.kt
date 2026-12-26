package com.routinio.ui

import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.junit4.AndroidComposeTestRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import com.routinio.MainActivity

/** The pencil, which an open routine only has while it's read-only. */
val hasEditButton = hasContentDescription("Edit routine")

/** Switches the open routine to edit mode. */
fun AndroidComposeTestRule<*, MainActivity>.startEditing() {
    onNodeWithContentDescription("Edit routine").performClick()
    waitUntilExactlyOneExists(hasContentDescription("Save routine"))
}
