package com.routinio.ui

import androidx.activity.compose.BackHandler
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.res.stringResource
import com.routinio.R

/**
 * Wraps a screen whose changes are lost on leaving it. While [hasUnsavedChanges], going back asks
 * whether to keep them: Discard calls [onLeave] and Save calls [onSaveAndLeave]. Otherwise going
 * back just leaves. This covers Android's own back, and [screen] gets the action for its back arrow.
 */
@Composable
fun AskBeforeLeaving(
    hasUnsavedChanges: Boolean,
    onLeave: () -> Unit,
    onSaveAndLeave: () -> Unit,
    screen: @Composable (onBack: () -> Unit) -> Unit,
) {
    var isAsking by rememberSaveable { mutableStateOf(false) }

    // Off when there's nothing to ask, so that Android can preview the screen behind during a back swipe.
    BackHandler(enabled = hasUnsavedChanges) { isAsking = true }

    screen { if (hasUnsavedChanges) isAsking = true else onLeave() }

    if (isAsking) {
        UnsavedChangesDialog(
            onCancel = { isAsking = false },
            onDiscard = {
                isAsking = false
                onLeave()
            },
            onSave = {
                isAsking = false
                onSaveAndLeave()
            },
        )
    }
}

@Composable
private fun UnsavedChangesDialog(onCancel: () -> Unit, onDiscard: () -> Unit, onSave: () -> Unit) {
    AlertDialog(
        onDismissRequest = onCancel,
        title = { Text(stringResource(R.string.unsaved_changes_title)) },
        text = { Text(stringResource(R.string.unsaved_changes_text)) },
        dismissButton = {
            // Laid out from the right, so this reads Cancel, Discard, Save.
            TextButton(onClick = onDiscard) { Text(stringResource(R.string.discard)) }
            TextButton(onClick = onCancel) { Text(stringResource(R.string.cancel)) }
        },
        confirmButton = {
            TextButton(onClick = onSave) { Text(stringResource(R.string.save)) }
        },
        containerColor = MaterialTheme.colorScheme.surface,
    )
}
