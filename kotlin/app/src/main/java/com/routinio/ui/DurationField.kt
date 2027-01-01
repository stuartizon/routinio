package com.routinio.ui

import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.SheetValue
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.routinio.R

/**
 * Shows how long a task lasts. Tapping it opens a [DurationPicker] in a sheet, where each change
 * counts straight away, so closing the sheet keeps what was picked.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DurationField(durationSeconds: Int, onDurationChange: (Int) -> Unit, modifier: Modifier = Modifier) {
    var isPicking by rememberSaveable { mutableStateOf(false) }
    val focusManager = LocalFocusManager.current

    TextButton(
        onClick = {
            // Closes the keyboard, which would otherwise come back once the sheet closes.
            focusManager.clearFocus()
            isPicking = true
        },
        modifier = modifier,
        contentPadding = ButtonDefaults.TextButtonWithIconContentPadding,
    ) {
        Icon(
            painter = painterResource(R.drawable.ic_hourglass),
            contentDescription = stringResource(R.string.duration),
            modifier = Modifier.size(ButtonDefaults.IconSize),
        )
        Spacer(Modifier.width(ButtonDefaults.IconSpacing))
        Text(LocalResources.current.formatDuration(durationSeconds))
    }

    if (isPicking) {
        ModalBottomSheet(
            onDismissRequest = { isPicking = false },
            sheetState = rememberBottomSheetState(
                initialValue = SheetValue.Hidden,
                enabledValues = setOf(SheetValue.Hidden, SheetValue.Expanded),
            ),
            containerColor = MaterialTheme.colorScheme.surface,
        ) {
            DurationPicker(
                initialSeconds = durationSeconds,
                onDurationChange = onDurationChange,
                modifier = Modifier.padding(start = ScreenMargin, end = ScreenMargin, bottom = 24.dp),
            )
        }
    }
}
