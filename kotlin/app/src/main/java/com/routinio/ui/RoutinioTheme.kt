package com.routinio.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp

// Every role that a screen or Material component here uses is set, as Material's own colours are purple.
private val LightColors = lightColorScheme(
    primary = Color(0xFF00629D),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFCFE5FF),
    onPrimaryContainer = Color(0xFF001D34),
    inversePrimary = Color(0xFF99CBFF),
    secondary = Color(0xFF4F6070),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFCFE5FF),
    onSecondaryContainer = Color(0xFF004A78),
    background = Color(0xFFECF1F9),
    onBackground = Color(0xFF181C20),
    surface = Color(0xFFFFFFFF),
    onSurface = Color(0xFF181C20),
    surfaceVariant = Color(0xFFDAE1EA),
    onSurfaceVariant = Color(0xFF42474E),
    inverseSurface = Color(0xFF2D3135),
    inverseOnSurface = Color(0xFFEFF1F6),
    outline = Color(0xFF72787E),
    outlineVariant = Color(0xFFC2C7CF),
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF99CBFF),
    onPrimary = Color(0xFF003355),
    primaryContainer = Color(0xFF004A78),
    onPrimaryContainer = Color(0xFFCFE5FF),
    inversePrimary = Color(0xFF00629D),
    secondary = Color(0xFFB7C9DB),
    onSecondary = Color(0xFF213240),
    secondaryContainer = Color(0xFF14395A),
    onSecondaryContainer = Color(0xFFCFE5FF),
    background = Color(0xFF0E1419),
    onBackground = Color(0xFFE1ECF8),
    surface = Color(0xFF1B232B),
    onSurface = Color(0xFFE1ECF8),
    surfaceVariant = Color(0xFF2B343D),
    onSurfaceVariant = Color(0xFFBAC6D3),
    inverseSurface = Color(0xFFE0E3E8),
    inverseOnSurface = Color(0xFF2D3135),
    outline = Color(0xFF8C9199),
    outlineVariant = Color(0xFF42474E),
)

private val MaterialTypography = Typography()

/** Material's text styles, with the ones for headings made bigger and bolder. */
private val RoutinioTypography = MaterialTypography.copy(
    // The heading of a screen.
    displaySmall = MaterialTypography.displaySmall.copy(
        fontSize = 40.sp,
        lineHeight = 44.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = (-0.02).em,
    ),
    // A routine on the home screen.
    headlineLarge = MaterialTypography.headlineLarge.copy(
        lineHeight = 36.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = (-0.02).em,
    ),
)

/** A task's name in a list. Between Material's medium and large titles, to match its bigger icon. */
val Typography.taskName: TextStyle
    get() = titleMedium.copy(fontSize = 18.sp)

/** Material 3 theme for the whole app, in Routinio's own colours rather than the wallpaper-based ones. */
@Composable
fun RoutinioTheme(darkTheme: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        typography = RoutinioTypography,
        content = content,
    )
}
