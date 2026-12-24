package com.routinio.ui

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithText
import com.routinio.MainActivity
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** Launches the real activity, so this also proves the manifest, theme and activity work together. */
@RunWith(RobolectricTestRunner::class)
class HomeScreenTest {
    @get:Rule
    val composeRule = createAndroidComposeRule<MainActivity>()

    @Test
    fun `opens on an empty routines list`() {
        composeRule.onNodeWithText("My Routines").assertIsDisplayed()
        composeRule.onNodeWithText("No routines yet").assertIsDisplayed()
    }
}
