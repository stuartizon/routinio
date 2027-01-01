package com.routinio.ui

import androidx.annotation.DrawableRes
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.width
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.FloatingActionButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

private val FloatingButtonHeight = 64.dp

/** Space to leave at the end of a scrolling screen, so that the floating button never covers its last item. */
val FloatingButtonClearance = FloatingButtonHeight + 32.dp

/**
 * The main thing to do on a screen, floating in its bottom corner. Every screen uses this one, so
 * that they all match.
 *
 * [description] is what a screen reader says, if [label] alone isn't enough. When not [enabled] it's
 * greyed out, and tapping it calls [onDisabledClick] instead, for saying why it can't be used.
 */
@Composable
fun FloatingButton(
    @DrawableRes icon: Int,
    label: String,
    onClick: () -> Unit,
    description: String = label,
    enabled: Boolean = true,
    onDisabledClick: () -> Unit = {},
) {
    val colors = MaterialTheme.colorScheme
    ExtendedFloatingActionButton(
        onClick = if (enabled) onClick else onDisabledClick,
        modifier = Modifier.heightIn(min = FloatingButtonHeight),
        shape = MaterialTheme.shapes.largeIncreased,
        containerColor = if (enabled) colors.primary else colors.surfaceVariant,
        contentColor = if (enabled) colors.onPrimary else colors.onSurface.copy(alpha = 0.38f),
        elevation = if (enabled) {
            FloatingActionButtonDefaults.elevation()
        } else {
            FloatingActionButtonDefaults.elevation(0.dp, 0.dp, 0.dp, 0.dp)
        },
    ) {
        Icon(painterResource(icon), contentDescription = null)
        Spacer(Modifier.width(12.dp))
        Text(
            text = label,
            modifier = Modifier.semantics { if (description != label) contentDescription = description },
            style = MaterialTheme.typography.titleMedium,
        )
    }
}
