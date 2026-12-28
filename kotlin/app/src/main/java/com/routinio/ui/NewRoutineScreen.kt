package com.routinio.ui

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.routinio.R
import com.routinio.data.Routine
import java.util.UUID

/**
 * Screen for creating a routine, opened from the home screen's add button. Nothing is kept unless
 * it's saved. [onSave] is the tick, and [onSaveAndLeave] is for saving on the way out.
 */
@Composable
fun NewRoutineScreen(onSave: (Routine) -> Unit, onSaveAndLeave: (Routine) -> Unit, onBack: () -> Unit) {
    // One id for as long as the screen is open, so tapping save twice can't add two routines.
    val id = rememberSaveable { UUID.randomUUID().toString() }
    var name by rememberSaveable { mutableStateOf("") }

    AskBeforeLeaving(
        // Even an untouched new routine would be lost, because there's no saved one to go back to.
        hasUnsavedChanges = true,
        onLeave = onBack,
        onSaveAndLeave = { onSaveAndLeave(Routine(id = id, name = name)) },
    ) { leave ->
        Scaffold(
            containerColor = MaterialTheme.colorScheme.background,
            topBar = {
                ScreenTopBar(
                    title = stringResource(R.string.new_routine_title),
                    onBack = leave,
                    actions = {
                        IconButton(onClick = { onSave(Routine(id = id, name = name)) }) {
                            Icon(painterResource(R.drawable.ic_check), stringResource(R.string.save_routine))
                        }
                    },
                )
            },
        ) { innerPadding ->
            NameField(
                name = name,
                onNameChange = { name = it },
                placeholder = stringResource(R.string.routine_name_placeholder),
                modifier = Modifier.padding(innerPadding).padding(16.dp),
            )
        }
    }
}
