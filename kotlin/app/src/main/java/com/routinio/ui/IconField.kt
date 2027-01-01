package com.routinio.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.SheetValue
import androidx.compose.material3.Surface
import androidx.compose.material3.rememberBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.dp
import com.routinio.R
import kotlinx.coroutines.launch

/**
 * Shows the chosen [icon], for use beside a [NameField], whose outline it matches. Tapping it opens
 * an [IconPicker] in a sheet, which closes once an icon is picked.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun IconField(icon: String, onIconChange: (String) -> Unit, modifier: Modifier = Modifier) {
    var isPicking by rememberSaveable { mutableStateOf(false) }
    val focusManager = LocalFocusManager.current
    val description = stringResource(R.string.icon)
    val current = taskIcon(icon)

    Surface(
        onClick = {
            // Closes the keyboard, which would otherwise come back once the sheet closes.
            focusManager.clearFocus()
            isPicking = true
        },
        modifier = modifier.size(56.dp).semantics {
            role = Role.Button
            contentDescription = description
            current?.let { stateDescription = it.label }
        },
        shape = MaterialTheme.shapes.large,
        color = Color.Transparent,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
    ) {
        Box(Modifier.padding(10.dp)) {
            current?.let {
                Image(painterResource(it.picture), contentDescription = null, modifier = Modifier.fillMaxSize())
            }
        }
    }

    if (isPicking) {
        val scope = rememberCoroutineScope()
        val sheetState = rememberBottomSheetState(
            initialValue = SheetValue.Hidden,
            enabledValues = setOf(SheetValue.Hidden, SheetValue.Expanded),
        )
        ModalBottomSheet(
            onDismissRequest = { isPicking = false },
            sheetState = sheetState,
            containerColor = MaterialTheme.colorScheme.surface,
        ) {
            IconPicker(
                selected = icon,
                onPick = {
                    onIconChange(it)
                    scope.launch { sheetState.hide() }.invokeOnCompletion { isPicking = false }
                },
                // Keeps the last search results above the keyboard.
                modifier = Modifier.imePadding(),
            )
        }
    }
}
