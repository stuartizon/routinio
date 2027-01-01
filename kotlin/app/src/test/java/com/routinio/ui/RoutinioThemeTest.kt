package com.routinio.ui

import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.test.junit4.v2.createComposeRule
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** The least contrast that Material and WCAG ask for between small text and what's behind it. */
private const val READABLE_CONTRAST = 4.5f

@RunWith(RobolectricTestRunner::class)
class RoutinioThemeTest {
    @get:Rule
    val composeRule = createComposeRule()

    private fun colors(darkTheme: Boolean): ColorScheme {
        lateinit var colors: ColorScheme
        composeRule.setContent { RoutinioTheme(darkTheme) { colors = MaterialTheme.colorScheme } }
        composeRule.waitForIdle()
        return colors
    }

    private fun assertReadable(description: String, text: Color, background: Color) {
        val (darker, lighter) = listOf(text.luminance(), background.luminance()).sorted()
        val contrast = (lighter + 0.05f) / (darker + 0.05f)
        assertTrue("$description has a contrast of $contrast", contrast >= READABLE_CONTRAST)
    }

    private fun assertTextIsReadable(colors: ColorScheme) = with(colors) {
        assertReadable("Floating button", onPrimary, primary)
        assertReadable("Routine block", onPrimaryContainer, primaryContainer)
        assertReadable("Side button", onSecondaryContainer, secondaryContainer)
        assertReadable("Heading", onBackground, background)
        assertReadable("Summary", onSurfaceVariant, background)
        assertReadable("Button without a background", primary, background)
        assertReadable("Dialog button", primary, surface)
        assertReadable("Overtime", error, background)
        assertReadable("Task", onSurface, surface)
        assertReadable("Task duration", onSurfaceVariant, surface)
        assertReadable("Snackbar", inverseOnSurface, inverseSurface)
    }

    @Test
    fun `text is readable in the light theme`() = assertTextIsReadable(colors(darkTheme = false))

    @Test
    fun `text is readable in the dark theme`() = assertTextIsReadable(colors(darkTheme = true))
}
