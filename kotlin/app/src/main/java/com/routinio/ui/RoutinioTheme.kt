package com.routinio.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val LightColors = lightColorScheme(
    primary = Color(0xFF00AA55),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFF9ECAFF),
    onPrimaryContainer = Color(0xFF001D36),
    secondary = Color(0xFF4F7DA3),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFD8EAFF),
    onSecondaryContainer = Color(0xFF0D3A5A),
    background = Color(0xFFECECF0),
    surface = Color(0xFFFFFFFF),
    surfaceVariant = Color(0xFFE0E0E0),
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF9ECAFF),
    onPrimary = Color(0xFF003258),
    primaryContainer = Color(0xFF00497D),
    onPrimaryContainer = Color(0xFFD1E4FF),
    secondary = Color(0xFFA8CCEC),
    onSecondary = Color(0xFF0D3A5A),
    secondaryContainer = Color(0xFF2C4F6E),
    onSecondaryContainer = Color(0xFFD8EAFF),
    background = Color(0xFF121212),
    surface = Color(0xFF1E1E1E),
    surfaceVariant = Color(0xFF2C2C2C),
)

/** Material 3 theme for the whole app, in Routinio's own colours rather than the wallpaper-based ones. */
@Composable
fun RoutinioTheme(darkTheme: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = if (darkTheme) DarkColors else LightColors, content = content)
}
